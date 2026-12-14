import { useEffect, useState } from "react";
import { Package, RefreshCw, ShoppingBag, CheckCircle, Truck, XCircle, ArrowLeft, Plus, Pencil, Trash2, BarChart3 } from "lucide-react";
import "./VendorDashboard.css";

const categories = ["Fruits & Vegetables", "Dairy & Bakery", "Snacks & Packaged Food", "Beverages", "Household Care"];
const blankProduct = { title: "", brand: "", unit: "1 unit", category: "Fruits & Vegetables", price: "", mrp: "", imageUrl: "", stock: "1", description: "", is_deal: false };

function VendorDashboard({ authorizedRequest, onBack }) {
  const [tab, setTab] = useState("overview");
  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [categoryRows, setCategoryRows] = useState([]);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(blankProduct);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [updatingOrder, setUpdatingOrder] = useState(null);

  const requestJson = async (url, options = {}) => {
    const response = await authorizedRequest(url, options);
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || data.detail || "Request failed.");
    return data;
  };

  const loadAll = async () => {
    try {
      setLoading(true); setError("");
      const [stats, productRows, orderRows, categoryData] = await Promise.all([
        requestJson("/api/vendor/dashboard/"),
        requestJson("/api/vendor/products/"),
        requestJson("/api/vendor/orders/"),
        requestJson("/api/products/categories/"),
      ]);
      setSummary(stats); setProducts(Array.isArray(productRows) ? productRows : []); setOrders(Array.isArray(orderRows) ? orderRows : []); setCategoryRows(Array.isArray(categoryData) ? categoryData : []);
    } catch (err) { setError(err.message || "Unable to load vendor data."); }
    finally { setLoading(false); }
  };
  useEffect(() => { loadAll(); }, []);

  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingOrder(orderId); setError("");
      await requestJson(`/api/vendor/orders/${orderId}/update-status/`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: newStatus }) });
      setNotice(`Order #${orderId} updated.`); await loadAll();
    } catch (err) { setError(err.message); }
    finally { setUpdatingOrder(null); }
  };

  const startEdit = (product) => {
    setEditingId(product.id);
    setForm({ title: product.title || product.name, brand: product.brand || "", unit: product.unit || "1 unit", category: product.category, price: product.price, mrp: product.mrp || "", imageUrl: product.imageUrl || product.image || "", stock: product.stock, description: product.description || "", is_deal: Boolean(product.is_deal) });
    setTab("product-form");
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    try {
      setSaving(true); setError(""); setNotice("");
      const selectedCategory = categoryRows.find((row) => row.name === form.category);
      if (!selectedCategory) throw new Error("Please choose a valid category.");
      const payload = { ...form, title: form.title, imageUrl: form.imageUrl, price: Number(form.price), mrp: form.mrp === "" ? null : Number(form.mrp), stock: Number(form.stock), category: selectedCategory.id };
      const url = editingId ? `/api/vendor/products/${editingId}/update/` : "/api/vendor/products/add/";
      await requestJson(url, { method: editingId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      setNotice(editingId ? "Product updated." : "Product added."); setForm(blankProduct); setEditingId(null); setTab("products"); await loadAll();
    } catch (err) { setError(err.message); }
    finally { setSaving(false); }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try { await requestJson(`/api/vendor/products/${id}/delete/`, { method: "DELETE" }); setNotice("Product deleted."); await loadAll(); }
    catch (err) { setError(err.message); }
  };

  if (loading) return <div className="vendor-dashboard"><p className="vendor-loading">Loading vendor dashboard...</p></div>;
  const visibleProducts = products.filter(p => `${p.title || p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="vendor-dashboard">
      <div className="vendor-header"><div><span className="vendor-label">FRESHCART SELLER</span><h1>Vendor Dashboard</h1><p>Manage your products, sales and customer orders.</p></div><button className="vendor-refresh" onClick={loadAll}><RefreshCw size={17} /> Refresh</button></div>
      <div className="vendor-tabs">
        {[['overview','Overview'],['products','My Products'],['orders','Vendor Orders']].map(([value,label]) => <button key={value} className={tab===value?'active':''} onClick={()=>setTab(value)}>{label}</button>)}
      </div>
      {error && <div className="vendor-error">{error}</div>}{notice && <div className="vendor-notice">{notice}</div>}
      {tab === "overview" && <>
        <div className="vendor-stats">
          <div className="vendor-stat-card"><Package/><div><h3>{summary?.total_products ?? products.length}</h3><p>Total Products</p></div></div>
          <div className="vendor-stat-card"><ShoppingBag/><div><h3>{summary?.total_orders ?? orders.length}</h3><p>Total Orders</p></div></div>
          <div className="vendor-stat-card"><BarChart3/><div><h3>₹{Number(summary?.total_sales || 0).toFixed(2)}</h3><p>Total Sales</p></div></div>
          <div className="vendor-stat-card"><Truck/><div><h3>{summary?.pending_items ?? 0}</h3><p>Still to Pack</p></div></div>
        </div>
        <div className="vendor-overview-grid">
          <section className="vendor-panel"><h2>Sales — Last 7 Days</h2><div className="vendor-chart">{(summary?.sales_last_7_days || []).map((day) => { const max=Math.max(1,...(summary?.sales_last_7_days||[]).map(x=>x.sales)); return <div className="vendor-chart-column" key={day.day}><div className="vendor-chart-bar" style={{height:`${Math.max(4,day.sales/max*100)}%`}} title={`₹${day.sales}`}/><small>{day.day}</small></div>; })}</div></section>
          <section className="vendor-panel"><h2>Top Products</h2>{(summary?.top_products || []).length ? summary.top_products.map((p,i)=><div className="vendor-simple-row" key={i}><span>{p.product_title}</span><strong>{p.quantity} sold</strong></div>) : <p>No sales yet.</p>}</section>
        </div>
        <section className="vendor-panel"><h2>Items by Status</h2><div className="vendor-status-summary">{(summary?.items_by_status || []).map(s=><span key={s.vendor_status}>{s.vendor_status}: <strong>{s.count}</strong></span>)}</div></section>
      </>}
      {tab === "products" && <>
        <div className="vendor-products-heading"><div><h2>My Products</h2><p>{products.length} products listed</p></div><button className="vendor-confirm-btn" onClick={()=>{setForm(blankProduct);setEditingId(null);setTab("product-form");}}><Plus size={17}/> Add Product</button></div>
        <input className="vendor-search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products by title or brand..."/>
        <div className="vendor-product-list">{visibleProducts.map(p=><div className="vendor-product-row" key={p.id}><div><strong>{p.title || p.name}</strong><p>{p.brand} · {p.category_name || p.category} · ₹{p.price} · Stock {p.stock}</p></div><div><button onClick={()=>startEdit(p)} aria-label="Edit product"><Pencil size={17}/></button><button onClick={()=>deleteProduct(p.id)} aria-label="Delete product"><Trash2 size={17}/></button></div></div>)}</div>
      </>}
      {tab === "product-form" && <form className="vendor-product-form" onSubmit={saveProduct}><h2>{editingId ? "Edit Product" : "Add Product"}</h2><div className="vendor-form-grid">
        <label>Title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/></label><label>Brand<input required value={form.brand} onChange={e=>setForm({...form,brand:e.target.value})}/></label><label>Unit<input required value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}/></label>
        <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Price (₹)<input type="number" min="0.01" step="0.01" required value={form.price} onChange={e=>setForm({...form,price:e.target.value})}/></label><label>MRP (₹)<input type="number" min="0" step="0.01" value={form.mrp} onChange={e=>setForm({...form,mrp:e.target.value})}/></label><label>Stock<input type="number" min="0" required value={form.stock} onChange={e=>setForm({...form,stock:e.target.value})}/></label><label>Image URL<input type="url" value={form.imageUrl} onChange={e=>setForm({...form,imageUrl:e.target.value})}/></label>
        <label className="vendor-form-wide">Description<textarea value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/></label><label className="vendor-checkbox"><input type="checkbox" checked={form.is_deal} onChange={e=>setForm({...form,is_deal:e.target.checked})}/> Mark as a deal</label>
      </div><div className="vendor-form-actions"><button type="button" onClick={()=>setTab("products")}>Cancel</button><button type="submit" disabled={saving}>{saving?"Saving...":editingId?"Save Changes":"Add Product"}</button></div></form>}
      {tab === "orders" && <><div className="vendor-orders-heading"><h2>Customer Orders</h2><span>{orders.length} orders</span></div>{orders.length===0?<div className="vendor-empty"><Package size={45}/><h3>No orders yet</h3><p>Orders containing your products will appear here.</p></div>:<div className="vendor-orders-list">{orders.map(order=><div className="vendor-order-card" key={order.id}><div className="vendor-order-top"><div><h3>Order #{order.id}</h3><p>{new Date(order.created_at).toLocaleString()}</p></div><span className={`vendor-status ${order.status}`}>{order.status}</span></div><div className="vendor-order-items">{order.items?.map(item=><div className="vendor-order-item" key={item.id}><span>{item.product_title || item.product_name} × {item.quantity}</span><span>{item.vendor_status}</span></div>)}</div><div className="vendor-delivery-address"><strong>Delivery Address</strong><p>{order.delivery_address}</p><small>Slot: {order.delivery_slot} · Payment: {order.payment_method}</small></div><div className="vendor-order-bottom"><strong>Vendor Total: ₹{Number(order.vendor_total ?? 0).toFixed(2)}</strong><div className="vendor-order-actions">{order.items?.some(i=>i.vendor_status==='placed')&&<button className="vendor-confirm-btn" disabled={updatingOrder===order.id} onClick={()=>updateOrderStatus(order.id,'shipped')}><CheckCircle size={16}/> Mark Shipped</button>}{order.items?.some(i=>i.vendor_status==='shipped')&&<button className="vendor-deliver-btn" disabled={updatingOrder===order.id} onClick={()=>updateOrderStatus(order.id,'delivered')}><Truck size={16}/> Mark Delivered</button>}{updatingOrder===order.id&&<span>Updating...</span>}</div></div></div>)}</div>}</>}
      <button className="vendor-back-btn" onClick={onBack}><ArrowLeft size={17}/> Back to FreshCart</button>
    </div>
  );
}
export default VendorDashboard;
