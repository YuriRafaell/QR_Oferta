import { useState, useEffect, useRef } from 'react'
import { supabase } from './lib/supabase.js'
import Landing from './pages/Landing/Landing.jsx'
import Login from './pages/Login/Login.jsx'
import Register from './pages/Register/Register.jsx'
import ProductRequest from './pages/ProductRequest/ProductRequest.jsx'
import Recommendations from './pages/Recommendations/Recommendations.jsx'
import ProductDetail from './pages/ProductDetail/ProductDetail.jsx'
import Coupon from './pages/Coupon/Coupon.jsx'
import Validation from './pages/Validation/Validation.jsx'
import StoreMap from './pages/StoreMap/StoreMap.jsx'
import CorridorOffers from './pages/CorridorOffers/CorridorOffers.jsx'
import Profile from './pages/Profile/Profile.jsx'
import Dashboard from './pages/Dashboard/Dashboard.jsx'
import CartBar from './components/CartBar/CartBar.jsx'
import CartSummary from './pages/CartSummary/CartSummary.jsx'
import { getRecommendations, initCatalog } from './lib/recommendations.js'
import { loadCatalog } from './lib/catalog.js'
import { customerCodeFromId, getDailyCode } from './lib/coupons.js'

const params = new URLSearchParams(window.location.search)
const mode               = params.get('mode')
const corredor           = params.get('corredor') || '1'
const produtoBuscadoParam = params.get('produto_buscado') || ''

const PAGES = {
  LANDING:         'landing',
  LOGIN:           'login',
  REGISTER:        'register',
  PRODUCT_REQUEST: 'product_request',
  RECOMMENDATIONS: 'recommendations',
  PRODUCT_DETAIL:  'product_detail',
  COUPON:          'coupon',
  STORE_MAP:       'store_map',
  CORRIDOR_OFFERS: 'corridor_offers',
  PROFILE:         'profile',
  CART_SUMMARY:    'cart_summary',
}

const CART_HIDDEN_PAGES = new Set(['coupon', 'cart_summary', 'login', 'register', 'landing', 'product_request'])

export default function App() {
  const [navStack, setNavStack]         = useState([PAGES.LANDING])
  const page = navStack[navStack.length - 1]
  const navStackRef = useRef(navStack)
  useEffect(() => { navStackRef.current = navStack }, [navStack])

  const [customer,         setCustomer]        = useState(null)
  const [authReady,        setAuthReady]       = useState(false)
  const [produtoBuscado,   setProdutoBuscado]  = useState(produtoBuscadoParam)
  const [selectedProduct,  setSelectedProduct] = useState(null)
  const [pendingProduct,   setPendingProduct]  = useState(null)
  const [selectedCorridor, setSelectedCorridor] = useState(parseInt(corredor) || 1)
  const [mapDestCorridor,  setMapDestCorridor] = useState(null)
  const [userCorredor,     setUserCorredor]    = useState(parseInt(corredor) || 1)
  const [cart,             setCart]            = useState([])
  const [catalogSource,    setCatalogSource]   = useState('mock')

  // Carrega catálogo do Supabase (ou mock como fallback)
  useEffect(() => {
    loadCatalog().then(catalog => {
      initCatalog(catalog)
      setCatalogSource(catalog.source)
    })
  }, [])

  const addToCart = (product) => {
    setCart(c => c.find(i => i.product.id === product.id) ? c : [...c, { product }])
  }
  const removeFromCart = (productId) => setCart(c => c.filter(i => i.product.id !== productId))
  const clearCart      = ()           => setCart([])

  function navigate(p) {
    window.history.pushState({ qro: true }, '')
    setNavStack(s => [...s, p])
  }

  function goBack() {
    setNavStack(s => s.length > 1 ? s.slice(0, -1) : s)
  }

  function goToProductList() {
    setNavStack(s => {
      for (let i = s.length - 1; i >= 0; i--) {
        if (s[i] === PAGES.CORRIDOR_OFFERS || s[i] === PAGES.RECOMMENDATIONS) {
          return s.slice(0, i + 1)
        }
      }
      return [PAGES.LANDING]
    })
  }

  // Intercept browser back button so it navigates within the app
  useEffect(() => {
    window.history.replaceState({ qro: true }, '')
    const handler = () => {
      const stack = navStackRef.current
      if (stack.length > 1) {
        setNavStack(s => s.slice(0, -1))
        if (stack.length > 2) window.history.pushState({ qro: true }, '')
      }
    }
    window.addEventListener('popstate', handler)
    return () => window.removeEventListener('popstate', handler)
  }, [])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) setCustomer(sessionToCustomer(session))
      setAuthReady(true)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setCustomer(session ? sessionToCustomer(session) : null)
    })
    return () => subscription.unsubscribe()
  }, [])

  const sessionToCustomer = (session) => {
    const meta     = session.user.user_metadata || {}
    const baseCode = meta.customer_code || customerCodeFromId(session.user.id)
    return {
      id:           session.user.id,
      name:         meta.name || session.user.email,
      email:        session.user.email,
      customerCode: baseCode,
      dailyCode:    getDailyCode(baseCode),
    }
  }

  const handleSelectProduct = (p) => {
    setSelectedProduct(p)
    navigate(PAGES.PRODUCT_DETAIL)
  }

  const handleAuthSuccess = () => {
    if (pendingProduct) {
      setSelectedProduct(pendingProduct)
      setPendingProduct(null)
      setNavStack(s => {
        const withoutAuth = s.filter(p => p !== PAGES.LOGIN && p !== PAGES.REGISTER)
        return [...withoutAuth, PAGES.PRODUCT_DETAIL]
      })
    } else {
      goBack()
    }
  }

  const handleGetCoupon = () => {
    if (!customer) {
      setPendingProduct(selectedProduct)
      navigate(PAGES.LOGIN)
      return
    }
    navigate(PAGES.COUPON)
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setNavStack([PAGES.LANDING])
  }

  if (mode === 'totem') {
    return (
      <div className="w-full max-w-[430px] mx-auto min-h-screen bg-white">
        <Validation corredor={corredor} />
      </div>
    )
  }

  if (mode === 'dashboard') {
    return (
      <div className="w-full min-h-screen">
        <Dashboard storeId={params.get('store') || 'nordestao-001'} />
      </div>
    )
  }

  if (!authReady) {
    return (
      <div className="w-full max-w-[430px] mx-auto min-h-screen bg-white flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-nd-red border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const recommendations = getRecommendations(corredor, produtoBuscado)

  return (
    <div className="w-full max-w-[430px] mx-auto min-h-screen bg-white">

      {page === PAGES.LANDING && (
        <Landing
          corredor={corredor}
          customer={customer}
          onProfile={() => navigate(PAGES.PROFILE)}
          onContinue={(intent) => {
            if (intent === 'map')        { navigate(PAGES.STORE_MAP);       return }
            if (intent === 'offer')      { navigate(PAGES.CORRIDOR_OFFERS); return }
            if (intent === 'substitute') { navigate(PAGES.PRODUCT_REQUEST); return }
            navigate(PAGES.CORRIDOR_OFFERS)
          }}
        />
      )}

      {page === PAGES.LOGIN && (
        <Login
          onSuccess={handleAuthSuccess}
          onRegister={() => navigate(PAGES.REGISTER)}
          onBack={goBack}
        />
      )}

      {page === PAGES.REGISTER && (
        <Register
          onSuccess={handleAuthSuccess}
          onLogin={goBack}
          onBack={goBack}
        />
      )}

      {page === PAGES.PRODUCT_REQUEST && (
        <ProductRequest
          corredor={corredor}
          onContinue={(produto, corr) => {
            if (produto) setProdutoBuscado(produto)
            if (corr) setUserCorredor(corr)
            navigate(PAGES.RECOMMENDATIONS)
          }}
          onBack={goBack}
        />
      )}

      {page === PAGES.RECOMMENDATIONS && (
        <Recommendations
          recommendations={recommendations}
          corredor={corredor}
          customer={customer}
          cart={cart}
          onAddToCart={addToCart}
          onRemoveFromCart={removeFromCart}
          onSelectProduct={handleSelectProduct}
          onViewMap={(p) => {
            setMapDestCorridor(p.stock?.corredor || null)
            navigate(PAGES.STORE_MAP)
          }}
          onBack={goBack}
        />
      )}

      {page === PAGES.PRODUCT_DETAIL && selectedProduct && (
        <ProductDetail
          product={selectedProduct}
          userCorredor={userCorredor}
          customer={customer}
          cart={cart}
          onGetCoupon={handleGetCoupon}
          onAddToCart={addToCart}
          onRemoveFromCart={removeFromCart}
          onViewMap={(p) => {
            setMapDestCorridor(p.stock?.corredor || null)
            navigate(PAGES.STORE_MAP)
          }}
          onBack={goBack}
        />
      )}

      {page === PAGES.COUPON && selectedProduct && (
        <Coupon
          product={selectedProduct}
          corredor={corredor}
          customer={customer}
          onBack={goBack}
          onUsed={goToProductList}
        />
      )}

      {page === PAGES.STORE_MAP && (
        <StoreMap
          corredor={corredor}
          destCorredor={mapDestCorridor}
          onBack={() => { setMapDestCorridor(null); goBack() }}
          onGoToCorridor={(n) => {
            setSelectedCorridor(n)
            setUserCorredor(n)
            setMapDestCorridor(null)
            navigate(PAGES.CORRIDOR_OFFERS)
          }}
        />
      )}

      {page === PAGES.CORRIDOR_OFFERS && (
        <CorridorOffers
          key={selectedCorridor}
          initialCorredor={selectedCorridor}
          customer={customer}
          cart={cart}
          onAddToCart={addToCart}
          onRemoveFromCart={removeFromCart}
          onSelectProduct={(p) => {
            setUserCorredor(selectedCorridor)
            handleSelectProduct(p)
          }}
          onBack={goBack}
        />
      )}

      {page === PAGES.CART_SUMMARY && (
        <CartSummary
          cart={cart}
          customer={customer}
          onBack={goBack}
          onRemove={removeFromCart}
          onClearCart={() => { clearCart(); goBack() }}
        />
      )}

      {page === PAGES.PROFILE && customer && (
        <Profile
          customer={customer}
          onBack={goBack}
          onLogout={handleLogout}
        />
      )}

      {/* CartBar global — floats over browse pages */}
      {cart.length > 0 && !CART_HIDDEN_PAGES.has(page) && (
        <CartBar
          cart={cart}
          customer={customer}
          onViewCart={() => navigate(PAGES.CART_SUMMARY)}
          onRegister={() => navigate(PAGES.REGISTER)}
        />
      )}
    </div>
  )
}
