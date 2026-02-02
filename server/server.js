import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import userRouter from './routes/route.user.js';
import productRouter from './routes/route.product.js';
import recipeRouter from './routes/route.recipe.js';
import menuRouter from './routes/route.menu.js';
import recipeDetailRouter from './routes/route.recipe.detail.js';
import suplierRouter from './routes/route.supplier.js'
import purchaseRouter from './routes/route.purchase.js'
import auxiliarRouter from './routes/route.auxiliar.js'
import purchaseDetailRouter from './routes/route.purchase.detail.js'
import orderRouter from './routes/route.order.js';
import orderDetailRouter from './routes/route.order.detail.js';
import clientRouter from './routes/route.client.js';
import tableRouter from './routes/route.table.js';
import authRouter from './routes/route.auth.js';
import reportRouter from './routes/route.report.js';
import cookieParser from 'cookie-parser';
import multer from "multer";
import { fileURLToPath } from "url";
import path from "path";
import Stripe from 'stripe';

// recrear __dirname y __filename en ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Configuración de cors
const corsOptions = {
  origin: [
    "http://localhost:5173",
    process.env.FRONTEND_URL
  ],
  methods: ["GET", "PUT", "POST", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
};


app.use(cors(corsOptions));

// Configuración de Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // carpeta donde se guardan
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "_" + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage });

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

app.use(express.json());
app.use(express.urlencoded({ extended: true }))
app.use(cookieParser());
app.use((req, res, next) => {
  console.log('Cookies recibidas:', req.cookies);
  next();
});

// Rutas
// Ruta para subir imagen
app.post("/api/menus/upload", upload.single("imagen"), (req, res) => {
  const fileUrl = `http://localhost:3000/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

// Crear un checkout session
app.post('/api/orders/create_checkout_session', async (req, res) => {
  try {
    const { productos, mesa, cliente, total, metadata } = req.body;

    // Convertir productos a line_items
    const line_items = productos.map(producto => {
      // Validar que el producto tenga precio
      const precio = producto.precio_unitario || 0;
      if (precio <= 0) {
        throw new Error(`Producto "${producto.nombre}" no tiene precio válido`);
      }

      return {
        price_data: {
          currency: 'pyg',
          product_data: {
            name: producto.nombre || 'Producto',
            description: `Mesa ${mesa.numero}`,
            metadata: {
              producto_id: producto.peid?.toString() || '0'
            }
          },
          unit_amount: Math.round(precio),
        },
        quantity: producto.cantidad || 1,
      };
    });

    // Crear sesión de checkout
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items,
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}&mesa=${mesa.mid}`,
      cancel_url: `${process.env.FRONTEND_URL}/checkout/cancel?mesa=${mesa.mid}`,
      metadata: {
        ...metadata,
        tipo: 'pedido_restaurante'
      },
    });

    res.json({ url: session.url });

  } catch (error) {
    console.error('Error al crear sesión Stripe:', error);
    res.status(400).json({
      error: error.message,
      code: error.type || 'STRIPE_ERROR'
    });
  }
});

// Endpoint para verificar pago
app.post('/api/orders/verify_stripe_payment', async (req, res) => {
  try {
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        success: false,
        error: 'Se requiere sessionId'
      });
    }

    // Verificar con Stripe
    const session = await stripe.checkout.sessions.retrieve(sessionId, {
      expand: ['payment_intent']
    });

    if (session.payment_status === 'paid') {
      res.json({
        success: true,
        data: {
          sessionId: session.id,
          paymentIntentId: session.payment_intent?.id,
          amountPaid: session.amount_total / 100,
          currency: session.currency,
          metadata: session.metadata
        }
      });
    } else {
      res.json({
        success: false,
        error: `Pago no completado. Estado: ${session.payment_status}`
      });
    }

  } catch (error) {
    console.error('Error al verificar pago:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});
// Servir carpeta /uploads como pública
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use('/api', auxiliarRouter);
app.use('/api/users', userRouter);
app.use('/api/products', productRouter);
app.use('/api/recipes', recipeRouter, recipeDetailRouter);
app.use('/api/menus', menuRouter);
app.use('/api/purchases', purchaseRouter, purchaseDetailRouter);
app.use('/api/suppliers', suplierRouter);
app.use('/api/tables', tableRouter);
app.use('/api/orders', orderRouter, orderDetailRouter);
app.use('/api/clients', clientRouter);
app.use('/api/auth', authRouter);
app.use('/api/reports', reportRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('Servidor andando en ' + PORT))