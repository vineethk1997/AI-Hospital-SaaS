import bcrypt from 'bcryptjs';
import Tenant from '../models/tenant.model.js';
import User from '../models/user.model.js';
import { signToken } from '../utils/jwt.js';

export const register = async (req, res, next) => {
  try {
    const { hospitalName, tenantSlug, name, email, password } = req.body;

    const tenant = await Tenant.create({ name: hospitalName, slug: tenantSlug });
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      tenantId: tenant._id,
      name,
      email,
      passwordHash,
      role: 'admin'
    });

    res.status(201).json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, tenantId: user.tenantId }
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { tenantSlug, email, password } = req.body;
    const tenant = await Tenant.findOne({ slug: tenantSlug, isActive: true });

    if (!tenant) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = await User.findOne({ tenantId: tenant._id, email });
    const passwordMatches = user ? await bcrypt.compare(password, user.passwordHash) : false;

    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, tenantId: user.tenantId }
    });
  } catch (error) {
    next(error);
  }
};
