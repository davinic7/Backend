import jwt from 'jsonwebtoken';
import { Usuario } from '../models/Usuario';

interface TokenPayload {
    id: number;
    email: string;
    rol: string;
    empresaId: number | null;
}

interface DecodedToken extends TokenPayload {
    iat: number;
    exp: number;
}

export class AuthService {
    /**
     * Generate access and refresh tokens
     */
    generateTokens(usuario: Usuario): { accessToken: string; refreshToken: string } {
        const payload: TokenPayload = {
            id: usuario.id!,
            email: usuario.email,
            rol: usuario.rol,
            empresaId: usuario.empresaId || null
        };

        const accessToken = jwt.sign(
            payload,
            process.env.JWT_SECRET || 'default_secret',
            { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
        );

        const refreshToken = jwt.sign(
            payload,
            process.env.JWT_REFRESH_SECRET || 'default_refresh_secret',
            { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
        );

        return { accessToken, refreshToken };
    }

    /**
     * Verify access token
     */
    verifyAccessToken(token: string): DecodedToken | null {
        try {
            return jwt.verify(token, process.env.JWT_SECRET || 'default_secret') as DecodedToken;
        } catch (error) {
            return null;
        }
    }

    /**
     * Verify refresh token
     */
    verifyRefreshToken(token: string): DecodedToken | null {
        try {
            return jwt.verify(
                token,
                process.env.JWT_REFRESH_SECRET || 'default_refresh_secret'
            ) as DecodedToken;
        } catch (error) {
            return null;
        }
    }
}
