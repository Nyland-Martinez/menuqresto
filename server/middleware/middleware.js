import jwt from 'jsonwebtoken'

export const verifyAdmin = (req, res, next) => {
  const token = req.cookies?.userToken;
  console.log(req.cookies);
  if (!token) return res.status(401).json({ message: 'No autorizado' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.id_rol !== 1) {
      return res.status(403).json({ error: 'Unauthorized only admin user' });
    }
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

export const verifyAdminOrSelf = (req, res, next) => {
  const uidFromToken = Number(req.user.uid);
  const uidFromParams = Number(req.params.uid);

  if (req.user.id_rol === 1 || uidFromToken === uidFromParams) {
    return next();
  }

  return res.status(403).json({ error: 'Unauthorized only admin or owner' });
};

export const verifyToken = (req, res, next) => {
  const token = req.cookies?.userToken;
  console.log("TOKEN:", req.cookies.userToken);
  if (!token) {
    return res.status(401).json({ message: 'No autorizado' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Token inválido o expirado' });
  }
};

export const verifyCajero = (req, res, next) => {
  const token = req.cookies?.userToken;
  if (!token) {
    return res.status(401).json({ message: 'No autorizado' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (decoded.id_rol === 1 || decoded.id_rol === 2) {
      req.user = decoded;
      next();
    } else {
      return res.status(403).json({ error: 'Unauthorized only admin user or cajero' });
    }
  } catch (err) {
    return res.status(403).json({ error: 'Token inválido o expirado' });
  }
};

export const optionalAuth = (req, res, next) => {
  const token = req.cookies?.userToken;

  if (!token) {
    req.user = null;
    return next();
  }

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      req.user = null;
      return next();
    }

    req.user = user;
    next();
  });
};