document.addEventListener('DOMContentLoaded', function () {
     // ...existing code...
    // Limpieza de modales huérfanos al cargar la página
    document.querySelectorAll('.modal').forEach(m => m.remove());

    // ...existing code...

    // Reemplazar la función openQuickView por esta versión segura
    function openQuickView(prodId) {
        // eliminar modales previos por si quedó alguno
        document.querySelectorAll('.modal').forEach(m => m.remove());

        const p = productos.find(x => x.id === prodId);
        if (!p) return;
        const modal = document.createElement('div'); modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-box" role="dialog" aria-modal="true">
                <div style="display:flex;gap:12px;align-items:flex-start;flex-wrap:wrap">
                    <div style="flex:1;min-width:260px">
                        <img src="${imgFor(p)}" alt="${p.title}" style="width:100%;height:auto;border-radius:6px;margin-bottom:8px">
                        <div style="display:flex;gap:8px;flex-wrap:wrap">
                            ${p.certifications && p.certifications.length ? p.certifications.map(c=>`<img class="badge-cert" src="${c.img}" title="${c.name}" alt="${c.name}">`).join('') : ''}
                        </div>
                    </div>
                    <div style="flex:1.2;min-width:260px">
                        <h3 style="margin-top:0">${p.title}</h3>
                        <p style="color:#666">${p.description}</p>
                        <p style="margin:8px 0"><strong>Precio:</strong> $${p.price}${p.discount?` <small style="text-decoration:line-through;color:#999">$${p.price}</small> <strong>$${Math.round(p.price*(1 - p.discount/100))}</strong>`:''}</p>
                        <p style="margin:4px 0"><strong>Stock:</strong> ${p.stock}</p>
                        <p style="margin:4px 0"><strong>Detalles:</strong> ${p.details?.peso || p.details?.volumen || ''} • ${p.details?.calorias || ''}</p>
                        <p style="margin:8px 0"><strong>Ingredientes:</strong> ${p.ingredients ? p.ingredients.join(', ') : 'N/D'}</p>
                        <div style="display:flex;gap:8px;margin-top:12px">
                            <button id="q-add" style="padding:8px 12px;border-radius:6px;border:none;background:#d32f2f;color:#fff;cursor:pointer">Agregar</button>
                            <button id="q-close" style="padding:8px 12px;border-radius:6px;border:1px solid #ddd;background:#fff;cursor:pointer">Cerrar</button>
                        </div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        // cerrar al click fuera del modal-box
        modal.addEventListener('click', (e) => { if (e.target === modal) cleanup(); });

        // cerrar con Esc y limpiar listeners
        const escHandler = (e) => { if (e.key === 'Escape') cleanup(); };
        document.addEventListener('keydown', escHandler);

        function cleanup() { document.removeEventListener('keydown', escHandler); modal.remove(); }

        modal.querySelector('#q-close')?.addEventListener('click', cleanup);
        modal.querySelector('#q-add')?.addEventListener('click', () => { addToCart(p.id, 1); cleanup(); });
    }

    // Reemplazar la función openCheckout por esta versión segura
    function openCheckout(total) {
        // eliminar modales previos por si quedó alguno
        document.querySelectorAll('.modal').forEach(m => m.remove());

        const modal = document.createElement('div'); modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-box">
                <h3 style="margin-top:0">Finalizar compra</h3>
                <p>Total del pedido: <strong>$${(total||0).toFixed(0)}</strong></p>
                <form id="checkout-form" style="display:grid;gap:10px;margin-top:8px">
                    <input name="nombre" placeholder="Nombre completo" required style="padding:8px;border:1px solid #eaeaea;border-radius:6px">
                    <input name="email" type="email" placeholder="Email" required style="padding:8px;border:1px solid #eaeaea;border-radius:6px">
                    <textarea name="direccion" placeholder="Dirección de envío" required style="padding:8px;border:1px solid #eaeaea;border-radius:6px"></textarea>
                    <div style="display:flex;gap:8px;justify-content:flex-end">
                        <button type="button" id="checkout-cancel" style="padding:8px 12px;border-radius:6px;border:1px solid #ddd;background:#fff">Cancelar</button>
                        <button type="submit" style="padding:8px 12px;border-radius:6px;border:none;background:#d32f2f;color:#fff">Confirmar</button>
                    </div>
                </form>
            </div>
        `;
        document.body.appendChild(modal);

        // cerrar al click fuera del modal-box
        modal.addEventListener('click', (e) => { if (e.target === modal) cleanup(); });

        const escHandler = (e) => { if (e.key === 'Escape') cleanup(); };
        document.addEventListener('keydown', escHandler);

        function cleanup() { document.removeEventListener('keydown', escHandler); modal.remove(); }

        
modal.querySelector('#checkout-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // 1. Obtener datos del formulario
    const form = e.currentTarget;
    const clientData = {
        clientName: form.nombre.value || 'Consumidor Final',
        email: form.email.value || '',
        address: form.direccion.value || '',
        fecha: new Date().toLocaleDateString(),
        numeroFactura: 'A-' + Date.now(),
        // Los items deben venir del carrito guardado
        items: carrito.map(item => ({
             name: (productos.find(p=>p.id===item.id)?.title) || 'Producto',
             quantity: item.qty,
             price: item.price
        }))
    };


    sessionStorage.setItem('orderData', JSON.stringify(clientData));
    carrito = []; saveCart(); renderCartCount(); renderCartPanel();
    
    
    window.location.href = './factura.html';
    return; // Detiene la ejecución para asegurar la redirección

});
    }

    // Header container en index/productos
    const header = document.querySelector('.header-inner') || document.querySelector('.site-header .container');

    
    const cartStyles = `
    .cart-panel {
        position: fixed;
        top: 0;
        right: -380px;
        width: 380px;
        height: 100vh;
        background: #fff;
        box-shadow: -12px 0 30px rgba(0,0,0,0.12);
        transition: right .28s ease;
        z-index: 1200;
        display: flex;
        flex-direction: column;
        font-family: inherit;
    }
    .cart-panel.active { right: 0; }
    .cart-overlay {
        position: fixed;
        inset: 0;
        background: rgba(0,0,0,0.45);
        opacity: 0;
        visibility: hidden;
        transition: opacity .28s;
        z-index: 1190;
    }
    .cart-overlay.active { opacity: 1; visibility: visible; }
    .cart-header { padding: 16px; border-bottom: 1px solid #f0f0f0; display:flex;align-items:center;justify-content:space-between; }
    .cart-items { flex:1; overflow:auto; padding:12px; }
    .cart-footer { padding:16px; border-top:1px solid #f0f0f0; }
    .cart-item { display:flex; gap:12px; padding:10px 0; border-bottom:1px solid #f9f9f9; align-items:center; }
    .cart-item img { width:64px; height:64px; object-fit:cover; border-radius:6px; }
    .cart-item-info { flex:1; font-size:14px; }
    .cart-item-actions { display:flex; gap:8px; align-items:center; }
    .cart-button-inline { padding:8px 10px; border-radius:6px; border:1px solid #ddd; background:#fff; cursor:pointer; }
    .cart-checkout { background:#d32f2f; color:#fff; border:none; padding:10px 12px; border-radius:6px; cursor:pointer; width:100%; }
    .cart-clear { background:#f5f5f5; border:none; padding:10px 12px; border-radius:6px; cursor:pointer; width:100%; }
    .badge-cert { display:inline-block; width:28px; height:18px; object-fit:contain; margin-right:6px; vertical-align:middle; }
    .modal { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; background:rgba(0,0,0,0.45); z-index:1300; }
    .modal-box { background:#fff; border-radius:8px; padding:18px; max-width:900px; width:94%; max-height:90vh; overflow:auto; }
    .notif { position:fixed; right:20px; bottom:20px; padding:10px 14px; border-radius:6px; color:#fff; z-index:1400; box-shadow:0 6px 20px rgba(0,0,0,0.12); }
    `;
    document.head.insertAdjacentHTML('beforeend', `<style>${cartStyles}</style>`);


    const productos = [
        /* SNACKS (15) */
        {
            id: 'lays-clasicas',
            title: 'Papas Lays Clásicas',
            category: 'snacks',
            price: 850,
            img: "./img/productos/papaslaysclasicas.jpg",
            description: 'Crujientes papas fritas con el clásico sabor salado.',
            details: { peso: '150g', calorias: '220 kcal', origen: 'Argentina', vencimiento: '6 meses' },
            ingredients: ['papas', 'aceite vegetal', 'sal'],
            nutritionalInfo: { grasas: '15g', grasasSaturadas: '2.5g', carbohidratos: '25g', proteinas: '2g', sodio: '170mg' },
            stock: 50, rating: 4.8,
            reviews: [{ user: 'Juan', rating: 5, comment: 'Las mejores papas!' }],
            tags: ['papas', 'salado'], discount: 0, isNew: false, allergens: ['puede contener trazas de maní'],
            certifications: [{ name: 'Libre de Gluten', img: 'https://celiacos.org/wp-content/uploads/2018/05/simbolo-sin-gluten.jpg' }],
            barcode: '7790150479895', qrInfo: 'https://www.lays.com/products/lays-classic',
            shippingInfo: { weight: '150g', dimensions: '25x15x5cm', fragile: false }
        },
        {
            id: 'doritos-nacho',
            title: 'Doritos Nacho',
            category: 'snacks',
            price: 890,
            img: './img/productos/doritos.jpeg',
            description: 'Triángulos de maíz con intenso sabor a queso nacho.',
            details: { peso: '180g', calorias: '240 kcal', origen: 'Argentina', vencimiento: '8 meses' },
            ingredients: ['maíz', 'aceite', 'condimento queso'],
            nutritionalInfo: { grasas: '18g', carbohidratos: '28g', proteinas: '3g' },
            stock: 45, rating: 4.7,
            reviews: [{ user: 'Pedro', rating: 5, comment: 'Muy picante y sabroso' }],
            tags: ['nachos', 'picante'], discount: 10, isNew: false, allergens: ['lácteos', 'gluten'],
            certifications: [{ name: 'Kosher', img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Ou_kosher_logo.svg/240px-Ou_kosher_logo.svg.png' }],
            barcode: '7790150479901', qrInfo: 'https://www.doritos.com', shippingInfo: { weight: '180g', dimensions: '25x20x5cm' }
        },
        {
            id: 'pringles-original',
            title: 'Pringles Original',
            category: 'snacks',
            price: 950,
            img: './img/productos/pringlesoriginal.webp',
            description: 'Papas apiladas en tubo con el clásico sabor original.',
            details: { peso: '165g', calorias: '230 kcal', origen: 'USA', vencimiento: '12 meses' },
            ingredients: ['papa deshidratada', 'aceites vegetales', 'almidón'], nutritionalInfo: { grasas: '17g', carbohidratos: '25g', proteinas: '1g' },
            stock: 40, rating: 4.6,
            reviews: [{ user: 'Roberto', rating: 5, comment: 'Perfectas para compartir' }],
            tags: ['papas', 'tubo'], discount: 0, isNew: false, allergens: ['trigo', 'puede contener leche'],
            certifications: [{ name: 'ISO 22000', img: 'https://example.com/iso22000.png' }],
            barcode: '7790150479932', qrInfo: 'https://www.pringles.com', shippingInfo: { weight: '200g', dimensions: '30x8x8cm' }
        },
        {
            id: 'cheetos-crunchy',
            title: 'Cheetos Crunchy',
            category: 'snacks',
            price: 750,
            img: './img/productos/chetoscrunchy.jpg',
            description: 'Snacks de maíz con sabor intenso a queso.',
            details: { peso: '160g', calorias: '240 kcal', origen: 'Argentina', vencimiento: '6 meses' },
            ingredients: ['maíz', 'aceite', 'queso en polvo'], nutritionalInfo: { grasas: '16g', carbohidratos: '23g' },
            stock: 35, rating: 4.5,
            reviews: [{ user: 'Diego', rating: 5, comment: 'Crocan y sabrosos' }],
            tags: ['queso'], discount: 15, isNew: true, allergens: ['lácteos'],
            certifications: [{ name: 'FSSC 22000', img: 'https://example.com/fssc22000.png' }],
            barcode: '7790150479949', qrInfo: 'https://www.cheetos.com', shippingInfo: { weight: '160g', dimensions: '25x15x8cm' }
        },
        {
            id: 'manis-salado',
            title: 'Maní Salado',
            category: 'snacks',
            price: 420,
            img: './img/productos/manisalado.jpg',
            description: 'Maní tostado y salado, ideal para picar.',
            details: { peso: '120g', calorias: '600 kcal', origen: 'Argentina', vencimiento: '9 meses' },
            ingredients: ['maní', 'sal'],
            nutritionalInfo: { grasas: '50g', proteinas: '25g' },
            stock: 60, rating: 4.3,
            reviews: [], tags: ['maní', 'snack'], discount: 0, isNew: false, allergens: ['maní'],
            certifications: [{ name: 'HACCP', img: 'https://example.com/haccp.png' }],
            barcode: '7790000000001', qrInfo: '#', shippingInfo: { weight: '120g', dimensions: '15x10x3cm' }
        },
        {
            id: 'palitos-queso',
            title: 'Palitos de Queso',
            category: 'snacks',
            price: 390,
            img: './img/productos/palitosdequeso.jpg',
            description: 'Palitos crujientes con sabor a queso.',
            details: { peso: '120g', calorias: '210 kcal', origen: 'Argentina', vencimiento: '7 meses' },
            ingredients: ['harina', 'queso', 'aceite'], nutritionalInfo: { grasas: '12g', carbohidratos: '18g' },
            stock: 40, rating: 4.2, reviews: [], tags: ['queso'], discount: 0, isNew: false, allergens: ['lácteos', 'gluten'],
            certifications: [], barcode: '7790000000002', qrInfo: '#', shippingInfo: { weight: '120g' }
        },
        {
            id: 'puff-maiz',
            title: 'Puff Maíz',
            category: 'snacks',
            price: 360,
            img: './img/productos/puffmaiz.jpg',
            description: 'Bocados aireados y sabrosos.',
            details: { peso: '130g', calorias: '200 kcal', origen: 'Argentina', vencimiento: '8 meses' },
            ingredients: ['maíz', 'aceite'], nutritionalInfo: { grasas: '10g', carbohidratos: '28g' },
            stock: 48, rating: 3.9, reviews: [], tags: ['puff'], discount: 0, isNew: false, allergens: [], certifications: [], barcode: '7790000000003'
        },
        {
            id: 'nachos-cheddar',
            title: 'Nachos Cheddar',
            category: 'snacks',
            price: 990,
            img: './img/productos/nachcsocheddar.jpg',
            description: 'Nachos con condimento cheddar intenso.',
            details: { peso: '200g', calorias: '300 kcal', origen: 'Argentina', vencimiento: '7 meses' },
            ingredients: ['maíz', 'condimento cheddar'], nutritionalInfo: { grasas: '20g', carbohidratos: '30g' },
            stock: 20, rating: 4.6, reviews: [], tags: ['nachos'], discount: 0, isNew: false, allergens: ['lácteos'], certifications: [], barcode: '7790000000004'
        },
        {
            id: 'palomitas-micro',
            title: 'Palomitas Microondas',
            category: 'snacks',
            price: 430,
            img: './img/productos/palomitasmicroondas.jpg',
            description: 'Palomitas listas en 2 minutos.',
            details: { peso: '100g', calorias: '180 kcal', origen: 'Argentina', vencimiento: '9 meses' },
            ingredients: ['maíz', 'aceite'], nutritionalInfo: { grasas: '8g', carbohidratos: '22g' },
            stock: 70, rating: 4.1, reviews: [], tags: ['palomitas'], discount: 0, isNew: false, allergens: [], certifications: [], barcode: '7790000000005'
        },
        {
            id: 'mix-frutos',
            title: 'Mix Frutos Secos',
            category: 'snacks',
            price: 1200,
            img: './img/productos/mixfrutossecos.jpg',
            description: 'Mezcla de almendras, nueces y avellanas.',
            details: { peso: '200g', calorias: '600 kcal', origen: 'Argentina', vencimiento: '10 meses' },
            ingredients: ['almendras', 'nueces', 'avellanas'], nutritionalInfo: { grasas: '48g', proteinas: '15g' },
            stock: 15, rating: 4.7, reviews: [], tags: ['saludable', 'frutos'], discount: 0, isNew: false, allergens: ['frutos secos'],
            certifications: [{ name: 'Organic', img: 'https://example.com/organic.png' }], barcode: '7790000000006'
        },
        {
            id: 'galletas-saladas',
            title: 'Galletas Saladas',
            category: 'snacks',
            price: 480,
            img: './img/productos/galletassaladas.png',
            description: 'Galletas crujientes para acompañar.',
            details: { peso: '140g', calorias: '210 kcal', origen: 'Argentina', vencimiento: '6 meses' },
            ingredients: ['harina', 'sal', 'aceite'], nutritionalInfo: { grasas: '9g', carbohidratos: '28g' }, stock: 55, rating: 4.2,
            reviews: [], tags: ['galletas'], discount: 0, isNew: false, allergens: ['gluten'], certifications: [], barcode: '7790000000007'
        },
        {
            id: 'bastoncitos-pan',
            title: 'Bastoncitos de Pan',
            category: 'snacks',
            price: 300,
            img: './img/productos/bastondepan.jpg',
            description: 'Bastoncitos crujientes perfectos con dips.',
            details: { peso: '120g', calorias: '190 kcal', origen: 'Argentina', vencimiento: '5 meses' }, ingredients: ['harina', 'sal'],
            nutritionalInfo: { carbohidratos: '30g' }, stock: 80, rating: 4.0, tags: ['pan'], discount: 0, isNew: false, allergens: ['gluten'], certifications: [], barcode: '7790000000008'
        },
        {
            id: 'tortitas-arroz',
            title: 'Tortitas de Arroz',
            category: 'snacks',
            price: 350,
            img: './img/productos/tortiasdearroz.jpg',
            description: 'Tortitas ligeras, bajo en calorías.',
            details: { peso: '110g', calorias: '90 kcal', origen: 'Argentina', vencimiento: '9 meses' },
            ingredients: ['arroz'], nutritionalInfo: { carbohidratos: '20g' }, stock: 90, rating: 4.1, tags: ['light'], discount: 0, isNew: false, allergens: [], certifications: [], barcode: '7790000000009'
        },

        /* BEBIDAS (15) */
        {
            id: 'coca-cola-500',
            title: 'Coca-Cola 500ml',
            category: 'bebidas',
            price: 650,
            img: './img/productos/Coca-Cola 500ml.jpg',
            description: 'Clásica bebida gaseosa.',
            details: { volumen: '500ml', calorias: '210 kcal', origen: 'Argentina', vencimiento: '12 meses' },
            ingredients: ['agua carbonatada', 'azúcar'], nutritionalInfo: { azucares: '53g' }, stock: 100, rating: 4.9,
            reviews: [{ user: 'Carlos', rating: 5, comment: 'Refrescante' }], tags: ['gaseosa'], discount: 0, isNew: false, allergens: [],
            certifications: [{ name: 'Kosher', img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/Ou_kosher_logo.svg/240px-Ou_kosher_logo.svg.png' }, { name: 'ISO 9001', img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/ISO_9001_logo.svg/240px-ISO_9001_logo.svg.png' }],
            barcode: '7790150479918', qrInfo: 'https://www.coca-cola.com', shippingInfo: { weight: '520g', dimensions: '6.5x6.5x20cm', refrigerated: true }
        },
        {
            id: 'fanta-500',
            title: 'Fanta 500ml',
            category: 'bebidas',
            price: 650,
            img: './img/productos/Fanta500m.jpg',
            description: 'Sabor naranja vibrante.',
            details: { volumen: '500ml', calorias: '200 kcal' },
            ingredients: ['agua', 'azúcar', 'saborizantes'], nutritionalInfo: { azucares: '45g' }, stock: 75, rating: 4.4, tags: ['gaseosa'], discount: 0, isNew: false, allergens: [], certifications: [], barcode: '7790000000010'
        },
        {
            id: 'sprite-500',
            title: 'Sprite 500ml',
            category: 'bebidas',
            price: 650,
            img: './img/productos/Sprite-500ml.jpg',
            description: 'Lima-limón refrescante.',
            details: { volumen: '500ml', calorias: '190 kcal' }, ingredients: ['agua', 'azúcar'], nutritionalInfo: { azucares: '40g' }, stock: 80, rating: 4.5, tags: ['gaseosa'], discount: 0, isNew: false, allergens: [], certifications: [], barcode: '7790000000011'
        },
        {
            id: 'agua-mineral-500',
            title: 'Agua Mineral 500ml',
            category: 'bebidas',
            price: 300,
            img: './img/productos/AguaMineral500ml.jpg',
            description: 'Agua mineral natural.',
            details: { volumen: '500ml', calorias: '0 kcal' }, ingredients: ['agua'], nutritionalInfo: { sodio: '10mg' }, stock: 200, rating: 4.6, tags: ['agua'], certifications: [{ name: 'ISO 9001', img: 'https://upload.wikimedia.org/wikipedia/commons/thumb/9/9d/ISO_9001_logo.svg/240px-ISO_9001_logo.svg.png' }], barcode: '7790000000012'
        },
        {
            id: 'agua-saborizada',
            title: 'Agua Saborizada 500ml',
            category: 'bebidas',
            price: 420,
            img: './img/productos/Agua-Saborizada-Aquarius-Manzana-500-Ml-_2.jpg',
            description: 'Agua con un toque de sabor.',
            details: { volumen: '500ml', calorias: '20 kcal' }, ingredients: ['agua', 'saborizantes'], nutritionalInfo: { azucares: '5g' }, stock: 65, rating: 3.9, tags: ['agua'], discount: 0, isNew: false, allergens: [], certifications: [], barcode: '7790000000013'
        },
        {
            id: 'jugo-natural-300',
            title: 'Jugo Natural 300ml',
            category: 'bebidas',
            price: 700,
            img: './img/productos/JugoNatural300ml.jpg',
            description: 'Jugo exprimido natural.',
            details: { volumen: '300ml', calorias: '120 kcal' }, ingredients: ['jugo de naranja'], nutritionalInfo: { azucares: '20g' }, stock: 60, rating: 4.5, tags: ['jugo', 'natural'], certifications: [{ name: '100% Natural', img: 'https://example.com/natural.png' }], barcode: '7790000000014'
        },
        {
            id: 'energetico-250',
            title: 'Energético 250ml',
            category: 'bebidas',
            price: 1200,
            img: './img/productos/Energético250ml.jpg',
            description: 'Energía para tu día.',
            details: { volumen: '250ml', calorias: '110 kcal' }, ingredients: ['cafeína', 'taurina'], nutritionalInfo: { cafeina: '80mg' }, stock: 40, rating: 4.0, tags: ['energético'], discount: 0, isNew: false, allergens: [], certifications: [], barcode: '7790000000015'
        },
        {
            id: 'te-frio-400',
            title: 'Té Frío 400ml',
            category: 'bebidas',
            price: 520,
            img: './img/productos/TéFrío400ml.jpg',
            description: 'Té frío listo para beber.',
            details: { volumen: '400ml', calorias: '90 kcal' }, ingredients: ['té', 'azúcar'], stock: 70, rating: 4.2, tags: ['té'], certifications: [], barcode: '7790000000016'
        },
        {
            id: 'cafe-frio-350',
            title: 'Café Frío 350ml',
            category: 'bebidas',
            price: 580,
            img: './img/productos/CaféFrío350ml.jpg',
            description: 'Café frío y cremoso.',
            details: { volumen: '350ml', calorias: '110 kcal' }, ingredients: ['café', 'leche'], allergens: ['leche'], stock: 50, rating: 4.3, tags: ['café'], barcode: '7790000000017'
        },
        {
            id: 'lech-choco-300',
            title: 'Leche Chocolatada 300ml',
            category: 'bebidas',
            price: 480,
            img: './img/productos/LecheChocolatada300ml.jpg',
            description: 'Leche con sabor a chocolate.',
            details: { volumen: '300ml', calorias: '180 kcal' }, ingredients: ['leche', 'cacao'], allergens: ['leche'], stock: 90, rating: 4.4, tags: ['leche'], barcode: '7790000000018'
        },
        {
            id: 'smoothie-400',
            title: 'Smoothie Tropical 400ml',
            category: 'bebidas',
            price: 1100,
            img: './img/productos/SmoothieTropical400ml.jpg',
            description: 'Smoothie de frutas tropicales.',
            details: { volumen: '400ml', calorias: '210 kcal' }, ingredients: ['mango', 'banana'], stock: 25, rating: 4.6, tags: ['natural'], barcode: '7790000000019'
        },
        {
            id: 'kombucha-330',
            title: 'Kombucha 330ml',
            category: 'bebidas',
            price: 950,
            img: './img/productos/Kombucha330ml.jpg',
            description: 'Kombucha artesanal.',
            details: { volumen: '330ml', calorias: '60 kcal' }, ingredients: ['té fermentado'], stock: 18, rating: 4.2, tags: ['fermentado'], certifications: [{ name: 'Organic', img: 'https://example.com/organic.png' }], barcode: '7790000000020'
        },
        {
            id: 'isotonica-500',
            title: 'Bebida Isotónica 500ml',
            category: 'bebidas',
            price: 780,
            img: './img/productos/Bebida Isotónica 500ml.jpg',
            description: 'Hidratación para el entrenamiento.',
            details: { volumen: '500ml', calorias: '120 kcal' }, ingredients: ['electrolitos'], stock: 47, rating: 4.1, tags: ['deporte'], barcode: '7790000000021'
        },
        {
            id: 'agua-tonica-350',
            title: 'Agua Tónica 350ml',
            category: 'bebidas',
            price: 520,
            img: './img/productos/AguaTónica350ml.jpg',
            description: 'Tónica con burbujas y quinina.',
            details: { volumen: '350ml', calorias: '120 kcal' }, stock: 30, rating: 4.0, tags: ['gaseosa'], barcode: '7790000000022'
        },

        /* DULCES (15) */
        {
            id: 'milka-oreo',
            title: 'Chocolate Milka Oreo',
            category: 'dulces',
            price: 950,
            img: './img/productos/ChocolateMilkaOreo.jpeg',
            description: 'Chocolate con trozos de galleta Oreo.',
            details: { peso: '100g', calorias: '545 kcal', origen: 'Alemania', vencimiento: '12 meses' },
            ingredients: ['chocolate', 'galleta'], nutritionalInfo: { grasas: '31g', carbohidratos: '58g' }, stock: 30, rating: 4.9, tags: ['chocolate'], allergens: ['leche', 'soja', 'gluten'],
            certifications: [{ name: 'Fair Trade', img: 'https://example.com/fairtrade.png' }], barcode: '7790000000023'
        },
        {
            id: 'oreo-clasica',
            title: 'Galletitas Oreo',
            category: 'dulces',
            price: 580,
            img: './img/productos/GalletitasOreo.jpeg',
            description: 'Galletas rellenas de crema.',
            details: { peso: '154g', calorias: '480 kcal' }, ingredients: ['harina', 'azúcar'], stock: 60, rating: 4.8, tags: ['galletas'], allergens: ['gluten'], barcode: '7790000000024'
        },
        {
            id: 'sugus',
            title: 'Caramelos Sugus',
            category: 'dulces',
            price: 320,
            img: './img/productos/CaramelosSugus.jpeg',
            description: 'Caramelos frutales surtidos.',
            details: { peso: '120g', calorias: '350 kcal' }, stock: 45, rating: 4.1, tags: ['caramelo'], barcode: '7790000000025'
        },
        {
            id: 'bombones',
            title: 'Bombones Surtidos',
            category: 'dulces',
            price: 1400,
            img: './img/productos/BombonesSurtidos.jpeg',
            description: 'Caja de bombones para regalar.',
            details: { peso: '300g', calorias: '600 kcal' }, stock: 20, rating: 4.6, tags: ['chocolate'], barcode: '7790000000026'
        },
        {
            id: 'gomitas-frutales',
            title: 'Gomitas Frutales',
            category: 'dulces',
            price: 360,
            img: './img/productos/GomitasFrutales.jpeg',
            description: 'Gomitas suaves y jugosas.',
            details: { peso: '120g', calorias: '380 kcal' }, stock: 55, rating: 4.0, tags: ['gomitas'], barcode: '7790000000027'
        },
        {
            id: 'brownie-ind',
            title: 'Brownie Individual',
            category: 'dulces',
            price: 420,
            img: './img/productos/brownieIndividua.jpeg',
            description: 'Brownie fresco y húmedo.',
            details: { peso: '80g', calorias: '350 kcal' }, stock: 28, rating: 4.5, tags: ['reposteria'], barcode: '7790000000028'
        },
        {
            id: 'helado-1l',
            title: 'Helado 1L',
            category: 'dulces',
            price: 1800,
            img: './img/productos/Helado1L.jpeg',
            description: 'Helado cremoso 1 litro.',
            details: { peso: '1L', calorias: '900 kcal' }, stock: 12, rating: 4.4, tags: ['postre'], certifications: [{ name: 'UTZ', img: 'https://example.com/utz.png' }], barcode: '7790000000029'
        },
        {
            id: 'turron-art',
            title: 'Turrón Artesanal',
            category: 'dulces',
            price: 700,
            img: './img/productos/TurrónArtesanal.jpeg',
            description: 'Turrón tradicional hecho a mano.',
            details: { peso: '250g', calorias: '500 kcal' }, stock: 30, rating: 4.3, tags: ['navidad'], barcode: '7790000000030'
        },
        {
            id: 'barrita-cereal',
            title: 'Barrita de Cereal',
            category: 'dulces',
            price: 290,
            img: './img/productos/BarritadeCereal.jpeg',
            description: 'Barrita para la merienda.',
            details: { peso: '40g', calorias: '150 kcal' }, stock: 100, rating: 4.0, tags: ['saludable'], certifications: [{ name: 'Non-GMO', img: 'https://example.com/nongmo.png' }], barcode: '7790000000031'
        },
        {
            id: 'cookies-art',
            title: 'Cookies Artesanales',
            category: 'dulces',
            price: 670,
            img: './img/productos/CookiesArtesanales.jpeg',
            description: 'Galletas caseras con chips.',
            details: { peso: '160g', calorias: '520 kcal' }, stock: 22, rating: 4.6, tags: ['galletas'], barcode: '7790000000032'
        },
        {
            id: 'pastelitos',
            title: 'Pastelitos',
            category: 'dulces',
            price: 480,
            img: './img/productos/Pastelitos.jpeg',
            description: 'Pastelitos listos para comer.',
            details: { peso: '120g', calorias: '400 kcal' }, stock: 40, rating: 4.2, tags: ['reposteria'], barcode: '7790000000033'
        },
        {
            id: 'mermelada-frutal',
            title: 'Mermelada Frutal',
            category: 'dulces',
            price: 550,
            img: './img/productos/MermeladaFrutal.jpeg',
            description: 'Mermelada de frutas variadas.',
            details: { peso: '300g', calorias: '200 kcal' }, stock: 65, rating: 4.1, tags: ['mermelada'], barcode: '7790000000034'
        },
        {
            id: 'dulce-de-leche',
            title: 'Dulce de Leche',
            category: 'dulces',
            price: 620,
            img: './img/productos/dulcedeLeche.jpeg',
            description: 'Dulce de leche tradicional.',
            details: { peso: '400g', calorias: '450 kcal' }, stock: 65, rating: 4.7, tags: ['dulce'], barcode: '7790000000035'
        },

        /* OTROS (15) */
        {
            id: 'encendedor-bic',
            title: 'Encendedor BIC',
            category: 'otros',
            price: 200,
            img: './img/productos/EncendedorBIC.jpeg',
            description: 'Encendedor confiable y práctico.',
            details: { peso: '20g', vencimiento: 'n/a' }, ingredients: [], nutritionalInfo: {}, stock: 80, rating: 4.5, tags: ['accesorios'], barcode: '7790000000036'
        },
        {
            id: 'papel-higienico',
            title: 'Papel Higiénico 4R',
            category: 'otros',
            price: 450,
            img: './img/productos/PapelHigiénico4R.jpeg',
            description: 'Pack de 4 rollos, suave y resistente.',
            details: { peso: '500g' }, stock: 120, rating: 4.4, tags: ['hogar'], barcode: '7790000000037'
        },
        {
            id: 'pilas-aa-pack',
            title: 'Baterías AA pack',
            category: 'otros',
            price: 900,
            img: './img/productos/batería AApack.jpeg',
            description: 'Pack de 4 pilas AA de larga duración.',
            details: { peso: '120g' }, stock: 90, rating: 4.2, tags: ['electronica'], barcode: '7790000000038'
        },
        {
            id: 'cepillo-dental',
            title: 'Cepillo Dental',
            category: 'otros',
            price: 380,
            img: './img/productos/CepilloDental.jpeg',
            description: 'Cepillo dental suave con mango ergonómico.',
            details: { peso: '20g' }, stock: 60, rating: 4.3, tags: ['higiene'], barcode: '7790000000039'
        },
        {
            id: 'jabon-liquido-500',
            title: 'Jabón Líquido 500ml',
            category: 'otros',
            price: 620,
            img: './img/productos/JabónLíquido500ml.jpeg',
            description: 'Jabón líquido para manos, fragancia suave.',
            details: { volumen: '500ml' }, stock: 55, rating: 4.1, tags: ['higiene'], barcode: '7790000000040'
        },
        {
            id: 'toalla-mano',
            title: 'Toalla de Mano',
            category: 'otros',
            price: 760,
            img: './img/productos/ToalladeMano.jpeg',
            description: 'Toalla absorbente tamaño mediano.',
            details: { peso: '300g' }, stock: 35, rating: 4.0, tags: ['hogar'], barcode: '7790000000041'
        },
        {
            id: 'bolsa-basura-30l',
            title: 'Bolsa Basura 30L',
            category: 'otros',
            price: 340,
            img: './img/productos/BolsaBasura30L.jpeg',
            description: 'Pack de 20 bolsas para basura.',
            details: { peso: '500g' }, stock: 70, rating: 4.1, tags: ['hogar'], barcode: '7790000000042'
        },
        {
            id: 'pilas-9v',
            title: 'Pilas 9V',
            category: 'otros',
            price: 650,
            img: './img/productos/Pilas9V.jpeg',
            description: 'Pila 9V para detectores y mandos.',
            details: { peso: '50g' }, stock: 45, rating: 4.2, tags: ['electronica'], barcode: '7790000000043'
        },
        {
            id: 'libreta-a5',
            title: 'Libreta A5',
            category: 'otros',
            price: 220,
            img: './img/productos/LibretaA5.jpeg',
            description: 'Libreta A5 con hojas rayadas.',
            details: { peso: '200g' }, stock: 110, rating: 4.3, tags: ['papeleria'], barcode: '7790000000044'
        },
        {
            id: 'agenda-2026',
            title: 'Agenda 2026',
            category: 'otros',
            price: 980,
            img: './img/productos/Agenda2026.jpeg',
            description: 'Agenda anual 2026 con calendario y notas.',
            details: { peso: '300g' }, stock: 25, rating: 4.5, tags: ['papeleria'], barcode: '7790000000045'
        },
        {
            id: 'cinta-adhesiva',
            title: 'Cinta Adhesiva',
            category: 'otros',
            price: 310,
            img: './img/productos/CintaAdhesiva.jpeg',
            description: 'Cinta adhesiva transparente para embalaje.',
            details: { peso: '100g' }, stock: 90, rating: 4.0, tags: ['hogar'], barcode: '7790000000046'
        },
        {
            id: 'utensilios-desechables',
            title: 'Utensilios Desechables',
            category: 'otros',
            price: 290,
            img: './img/productos/UtensiliosDesechables.jpeg',
            description: 'Pack de cucharas, tenedores y cuchillos plásticos.',
            details: { peso: '200g' }, stock: 130, rating: 4.0, tags: ['fiesta'], barcode: '7790000000047'
        },
        {
            id: 'mascara-facial',
            title: 'Máscara Facial',
            category: 'otros',
            price: 120,
            img: './img/productos/MáscaraFacial.jpeg',
            description: 'Máscara facial desechable.',
            details: { peso: '10g' }, stock: 150, rating: 3.9, tags: ['salud'], barcode: '7790000000048'
        },
        {
            id: 'juego-llaves',
            title: 'Juego de Llaves',
            category: 'otros',
            price: 1500,
            img: './img/productos/JuegodeLlave.jpeg',
            description: 'Juego de llaves múltiples.',
            details: { peso: '300g' }, stock: 10, rating: 4.6, tags: ['herramientas'], barcode: '7790000000049'
        },

        /* ADICIONALES para completar 60 */
        { id: 'snack-proteico', title: 'Snack Proteico', category: 'snacks', price: 780, img: './img/productos/snacksproteicos.webp', description: 'Snack alto en proteínas.', details: { peso: '60g', calorias: '220 kcal' }, stock: 30, rating: 4.2, tags: ['proteico'], barcode: '7790000000050', certifications: [{ name: 'Non-GMO', img: 'https://example.com/nongmo.png' }] },
        { id: 'galletitas-integrales', title: 'Galletitas Integrales', category: 'snacks', price: 560, img: './img/productos/gelletitasintegrales.jpg', description: 'Galletas integrales saludables.', details: { peso: '150g' }, stock: 55, rating: 4.1, tags: ['integral'], barcode: '7790000000051' },
        { id: 'cafe-instantaneo', title: 'Café Instantáneo 200g', category: 'bebidas', price: 950, img: './img/productos/CaféInstantáneo200g.jpg', description: 'Café instantáneo soluble.', details: { peso: '200g', calorias: '2 kcal' }, stock: 40, rating: 4.3, tags: ['café'], barcode: '7790000000052' },
        { id: 'jugo-manzana', title: 'Jugo de Manzana 300ml', category: 'bebidas', price: 650, img: './img/productos/JugodeManzana300ml.jpg', description: 'Jugo natural de manzana.', details: { volumen: '300ml' }, stock: 35, rating: 4.0, tags: ['jugo'], barcode: '7790000000053' },
        { id: 'caramelos-mint', title: 'Caramelos Mentolados', category: 'dulces', price: 250, img: './img/productos/CaramelosMentolados.jpeg', description: 'Caramelos refrescantes.', details: { peso: '80g' }, stock: 95, rating: 4.1, tags: ['menta'], barcode: '7790000000054' },
        { id: 'barra-choco-negro', title: 'Barra Chocolate Negro 70%', category: 'dulces', price: 780, img: './img/productos/BarraChocolateNegro70%.jpeg', description: 'Chocolate con 70% cacao.', details: { peso: '100g' }, stock: 28, rating: 4.6, tags: ['chocolate', 'oscuro'], barcode: '7790000000055' },
        { id: 'snack-vegetal', title: 'Snack Vegetal Horneado', category: 'snacks', price: 520, img: './img/productos/SnackVegetalHorneado.jpg', description: 'Snack horneado a base de verduras.', details: { peso: '80g' }, stock: 46, rating: 4.0, tags: ['saludable', 'vegano'], certifications: [{ name: 'Vegan', img: 'https://example.com/vegan.png' }], barcode: '7790000000056' },
        { id: 'bebida-almond', title: 'Bebida Almond 1L', category: 'bebidas', price: 1250, img: './img/productos/BebidaAlmond1L.jpg', description: 'Bebida vegetal de almendras.', details: { volumen: '1L' }, stock: 22, rating: 4.4, tags: ['vegetal', 'sin lactosa'], certifications: [{ name: 'Vegan', img: 'https://example.com/vegan.png' }], barcode: '7790000000057' },
        { id: 'chicle-frutas', title: 'Chicle Frutas', category: 'dulces', price: 180, img: './img/productos/ChicleFrutas.jpeg', description: 'Chicles pack multicolor.', details: { peso: '40g' }, stock: 140, rating: 3.8, tags: ['chicle'], barcode: '7790000000058' },
        { id: 'salsa-barbacoa', title: 'Salsa Barbacoa 250g', category: 'otros', price: 420, img: './img/productos/SalsaBarbacoa250g.jpeg', description: 'Salsa para acompañar snacks.', details: { peso: '250g' }, stock: 34, rating: 4.1, tags: ['condimento'], barcode: '7790000000059' },
        { id: 'mix-snack-frio', title: 'Mix Snack Frío', category: 'snacks', price: 880, img: './img/productos/MixSnackFrío.jpg', description: 'Selección de snacks para picnic.', details: { peso: '220g' }, stock: 18, rating: 4.2, tags: ['mix'], barcode: '7790000000060' },
        { id: 'suero-oral', title: 'Suero Oral 500ml', category: 'bebidas', price: 520, img: './img/productos/SueroOral500ml.jpg', description: 'Suero rehidratante.', details: { volumen: '500ml' }, stock: 26, rating: 4.1, tags: ['salud'], barcode: '7790000000061' },
        { id: 'miel-natural', title: 'Miel Natural 250g', category: 'dulces', price: 890, img: './img/productos/MielNatural250g.jpeg', description: 'Miel pura de flor.', details: { peso: '250g' }, stock: 24, rating: 4.7, tags: ['natural'], certifications: [{ name: 'Organic', img: 'https://example.com/organic.png' }], barcode: '7790000000062' },
        { id: 'toallitas-bebe', title: 'Toallitas Bebé 72u', category: 'otros', price: 650, img: './img/productos/ToallitasBebé72u.jpeg', description: 'Toallitas suaves para bebé.', details: { unidades: '72' }, stock: 88, rating: 4.5, tags: ['bebe'], barcode: '7790000000063' }
    ];

    // --- Utilidades ---
    function makeId(title) {
        return (title || '').toString().toLowerCase().trim().replace(/\s+/g, '-').replace(/[^\w\-]/g, '') || `prod-${Math.random().toString(36).slice(2,8)}`;
    }
    function imgFor(product) {
        if (!product) return '';
        if (product.img) return product.img;
        if (product.imgSeed) return `https://picsum.photos/seed/${encodeURIComponent(product.imgSeed)}/400/300`;
        return `https://picsum.photos/seed/${encodeURIComponent(product.title)}/400/300`;
    }

    // --- Carrito persistente ---
    let carrito = JSON.parse(localStorage.getItem('carrito')) || [];

    function saveCart() { localStorage.setItem('carrito', JSON.stringify(carrito)); }

    // Crear header + botón carrito + panel y overlay
    function crearHeaderCart() {
        if (!header) return;
        if (document.querySelector('.cart-toggle')) return;

        // botón en header
        const btn = document.createElement('button');
        btn.className = 'cart-toggle';
        btn.style = 'background:none;border:0;cursor:pointer;font-size:16px;padding:8px 12px;';
        btn.innerHTML = '🛒 <span class="cart-count">0</span>';
        header.appendChild(btn);

        // panel y overlay
        const panel = document.createElement('div'); panel.className = 'cart-panel';
       // ...existing code...
        panel.innerHTML = `
            <div class="cart-header">
                <strong>Tu carrito</strong>
                <button class="cart-close" aria-label="Cerrar" style="background:none;border:0;font-size:14px;cursor:pointer">Cerrar</button>
            </div>
            <div class="cart-items"></div>
            <div class="cart-footer">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
                    <div>Total:</div>
                    <div class="cart-total"><strong>$0</strong></div>
                </div>
                <div style="display:grid;gap:8px">
                    <button class="cart-checkout">Finalizar Compra</button>
                    <button class="cart-clear">Vaciar Carrito</button>
                </div>
            </div>
        `;
        document.body.appendChild(panel);

        const overlay = document.createElement('div'); overlay.className = 'cart-overlay';

        document.body.appendChild(overlay);
        document.body.appendChild(panel);

        btn.addEventListener('click', () => {
            panel.classList.add('active');
            overlay.classList.add('active');
            renderCartPanel();
        });
        overlay.addEventListener('click', () => { panel.classList.remove('active'); overlay.classList.remove('active'); });
        panel.querySelector('.cart-close').addEventListener('click', () => { panel.classList.remove('active'); overlay.classList.remove('active'); });

        panel.querySelector('.cart-clear').addEventListener('click', () => { clearCart(); });
        panel.querySelector('.cart-checkout').addEventListener('click', () => {
            const total = carrito.reduce((s,i) => {
                const p = productos.find(x=>x.id===i.id); return s + (p.price * i.qty);
            }, 0);
            panel.classList.remove('active'); overlay.classList.remove('active');
            openCheckout(total);
        });
    }

    // Cart operations
    function addToCart(productId, qty = 1) {
        const prod = productos.find(p => p.id === productId);
        if (!prod) return;
        const item = carrito.find(i => i.id === productId);
        if (item) item.qty = Math.min(prod.stock, item.qty + qty);
        else carrito.push({ id: productId, qty: Math.min(prod.stock, qty), price: prod.price });
        saveCart(); renderCartCount(); renderCartPanel(); showNotification(`${prod.title} agregado al carrito`);
    }
    function updateCartItem(productId, newQty) {
        const prod = productos.find(p => p.id === productId); if (!prod) return;
        carrito = carrito.map(i => i.id === productId ? { ...i, qty: Math.max(1, Math.min(prod.stock, newQty)) } : i);
        saveCart(); renderCartCount(); renderCartPanel();
    }
    function removeCartItem(productId) {
        carrito = carrito.filter(i => i.id !== productId); saveCart(); renderCartCount(); renderCartPanel();
    }
    function clearCart() { if (!carrito.length) return; if (!confirm('¿Vaciar carrito?')) return; carrito = []; saveCart(); renderCartCount(); renderCartPanel(); showNotification('Carrito vaciado', 'info'); }

    function renderCartCount() {
        const el = document.querySelector('.cart-count');
        if (!el) return;
        const total = carrito.reduce((s,i) => s + i.qty, 0);
        el.textContent = total;
    }

    function renderCartPanel() {
        const container = document.querySelector('.cart-items');
        const totalEl = document.querySelector('.cart-total strong');
        if (!container || !totalEl) return;
        if (!carrito.length) {
            container.innerHTML = `<div style="padding:18px;text-align:center;color:#666">Tu carrito está vacío</div>`;
            totalEl.textContent = '$0';
            return;
        }
        const html = carrito.map(it => {
            const p = productos.find(x => x.id === it.id);
            const subtotal = (p.price * it.qty).toFixed(0);
            return `
                <div class="cart-item" data-id="${it.id}">
                    <img src="${imgFor(p)}" alt="${p.title}">
                    <div class="cart-item-info">
                        <div style="font-weight:600">${p.title}</div>
                        <div style="color:#666;font-size:13px">$${p.price} × ${it.qty} = $${subtotal}</div>
                        <div style="margin-top:6px">
                            ${p.certifications && p.certifications.length ? p.certifications.slice(0,3).map(c=>`<img class="badge-cert" src="${c.img}" title="${c.name}" alt="${c.name}">`).join('') : ''}
                        </div>
                    </div>

                    <div class="cart-item-actions">
                        <button class="cart-button-inline dec" data-id="${it.id}">-</button>
                        <button class="cart-button-inline inc" data-id="${it.id}">+</button>
                        <button class="cart-button-inline rem" data-id="${it.id}" aria-label="Eliminar elemento">Eliminar</button>
                    </div>
                </div>
            `;
        }).join('');
        container.innerHTML = html;
        const total = carrito.reduce((s,i) => { const p = productos.find(x=>x.id===i.id); return s + (p.price * i.qty); }, 0);
        totalEl.textContent = `$${total.toFixed(0)}`;

        // attach events
        container.querySelectorAll('.inc').forEach(b => b.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id; const it = carrito.find(i=>i.id===id); if (it) updateCartItem(id, it.qty + 1);
        }));
        container.querySelectorAll('.dec').forEach(b => b.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id; const it = carrito.find(i=>i.id===id); if (it) {
                if (it.qty - 1 < 1) removeCartItem(id); else updateCartItem(id, it.qty - 1);
            }
        }));
        container.querySelectorAll('.rem').forEach(b => b.addEventListener('click', (e) => removeCartItem(e.currentTarget.dataset.id)));
    }

    // --- Notificaciones ---
    function showNotification(text, type = 'success') {
        const n = document.createElement('div'); n.className = 'notif '+type; n.textContent = text;
        n.style.background = type === 'success' ? '#4caf50' : (type === 'error' ? '#f44336' : '#2196f3');
        document.body.appendChild(n);
        setTimeout(()=> { n.style.opacity = '0'; n.style.transform = 'translateY(12px)'; setTimeout(()=> n.remove(),300); }, 1800);
    }

    // --- Render productos en secciones (snacks,bebidas,dulces,otros) ---
    function renderProducts() {
        const categories = ['snacks','bebidas','dulces','otros'];
        categories.forEach(cat => {
            let section = document.getElementById(cat);
            if (!section) return;
            let grid = section.querySelector('.productos-grid');
            if (!grid) {
                grid = document.createElement('div'); grid.className = 'productos-grid';
                const h2 = section.querySelector('h2'); if (h2) h2.insertAdjacentElement('afterend', grid); else section.appendChild(grid);
            } else grid.innerHTML = '';
            const items = productos.filter(p => p.category === cat);
            items.forEach(p => {
                const a = document.createElement('article'); a.className = 'producto-card'; a.dataset.id = p.id;
                a.innerHTML = `
                    <div class="card-image" style="height:180px;overflow:hidden">
                        <img src="${imgFor(p)}" alt="${p.title}" style="width:100%;height:100%;object-fit:cover">
                    </div>
                    <div class="card-content" style="padding:12px">
                        <h3 style="margin:0 0 6px">${p.title}</h3>
                        <p style="margin:0 0 8px;color:#666;font-size:14px">${p.description}</p>
                        <div style="display:flex;gap:8px;align-items:center;justify-content:space-between">
                            <div style="font-weight:600">$${p.price}${p.discount?` <small style="text-decoration:line-through;color:#999;margin-left:6px">$${p.price}</small>`:''}</div>
                            <div style="font-size:13px;color:#777">Stock: ${p.stock}</div>
                        </div>
                        <div style="display:flex;gap:8px;margin-top:10px">
                            <button class="btn-add" data-id="${p.id}" style="flex:1;padding:8px;border-radius:6px;border:none;background:#d32f2f;color:#fff;cursor:pointer">Agregar</button>
                            <button class="btn-view" data-id="${p.id}" style="flex:1;padding:8px;border-radius:6px;border:1px solid #ddd;background:#fff;cursor:pointer">Vista</button>
                        </div>
                    </div>
                `;
                grid.appendChild(a);
            });
            if (grid.children.length === 0) {
                const empty = document.createElement('p'); empty.textContent = 'No hay productos en esta categoría.'; section.appendChild(empty);
            }
        });

        // Delegación botones agregar / vista
        document.querySelectorAll('.btn-add').forEach(b => b.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id; addToCart(id, 1);
        }));
        document.querySelectorAll('.btn-view').forEach(b => b.addEventListener('click', (e) => {
            const id = e.currentTarget.dataset.id; openQuickView(id);
        }));
    }


    // --- Inicialización UI ---
    crearHeaderCart();
    renderCartCount();
    renderCartPanel();
    renderProducts();

    // Exponer para debug
    window.__productos = productos;
    window.__carrito = carrito;
    window.__addToCart = addToCart;
});
