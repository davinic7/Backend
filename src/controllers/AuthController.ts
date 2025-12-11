import { Request, Response } from 'express';

import bcrypt from 'bcrypt';
import { UsuarioRepository } from '../repositories/UsuarioRepository';
import { EmpresaRepository } from '../repositories/EmpresaRepository';
import { AuthService } from '../services/AuthService';
import { Usuario } from '../models/Usuario';

const usuarioRepository = new UsuarioRepository();
const empresaRepository = new EmpresaRepository();
const authService = new AuthService();

export class AuthController {
    /**
     * Register a new user
     */
    async register(req: Request, res: Response): Promise<void> {
        try {


            const { nombre, email, contrasena, rol, empresaData } = req.body;

            // Check if user exists
            const existingUser = await usuarioRepository.findByEmail(email);
            if (existingUser) {
                res.status(400).json({ message: 'Email ya registrado.' });
                return;
            }

            let idEmpresa: number | null = null;

            // If role is empresa, create or link empresa
            if (rol === 'empresa') {
                if (!empresaData) {
                    res.status(400).json({ message: 'Datos de empresa requeridos para rol empresa.' });
                    return;
                }

                // Check if empresa exists by CUIT
                let empresa = await empresaRepository.findByCuit(empresaData.cuit);
                if (!empresa) {
                    empresa = await empresaRepository.create(empresaData);
                }
                idEmpresa = empresa.id_empresa;
            }

            // Hash password
            const hashedPassword = await bcrypt.hash(contrasena, 10);

            // Create user
            const usuario = await usuarioRepository.create({
                nombre,
                email,
                contrasenaHash: hashedPassword,
                rol,
                id_empresa: idEmpresa
            });

            const tokens = authService.generateTokens(usuario);

            res.status(201).json({
                message: 'Usuario registrado exitosamente.',
                usuario: {
                    id_usuario: usuario.id_usuario,
                    nombre: usuario.nombre,
                    email: usuario.email,
                    rol: usuario.rol
                },
                ...tokens
            });
        } catch (error) {
            console.error('Error en registro:', error);
            res.status(500).json({ message: 'Error del servidor durante el registro.' });
        }
    }

    /**
     * Login user
     */
    async login(req: Request, res: Response): Promise<void> {
        try {


            const { email, contrasena } = req.body;

            console.log('Login attempt for:', email);
            const usuario = await usuarioRepository.findByEmail(email);
            if (!usuario) {
                console.log('User not found');
                res.status(401).json({ message: 'Credenciales inválidas.' });
                return;
            }
            console.log('User found:', usuario.id, usuario.email);
            console.log('Hash length:', usuario.contrasenaHash ? usuario.contrasenaHash.length : 'undefined');

            const isMatch = await bcrypt.compare(contrasena, usuario.contrasenaHash);
            if (!isMatch) {
                console.log('Password mismatch');
                res.status(401).json({ message: 'Credenciales inválidas.' });
                return;
            }

            console.log('Password match. Generating tokens...');
            const tokens = authService.generateTokens(usuario);
            console.log('Tokens generated');

            res.json({
                message: 'Login exitoso.',
                usuario: {
                    id_usuario: usuario.id_usuario,
                    nombre: usuario.nombre,
                    email: usuario.email,
                    rol: usuario.rol,
                    id_empresa: usuario.id_empresa
                },
                ...tokens
            });
        } catch (error: any) {
            console.error('Error en login:', error);
            res.status(500).json({
                message: 'Error del servidor durante el login.',
                error: error.message,
                stack: error.stack
            });
        }
    }

    /**
     * Refresh access token
     */
    async refreshToken(req: Request, res: Response): Promise<void> {
        try {
            const { refreshToken } = req.body;
            if (!refreshToken) {
                res.status(400).json({ message: 'Refresh token requerido.' });
                return;
            }

            const decoded = authService.verifyRefreshToken(refreshToken);
            if (!decoded) {
                res.status(403).json({ message: 'Refresh token inválido.' });
                return;
            }

            // Check if user still exists
            const usuario = await usuarioRepository.findById(decoded.id_usuario);
            if (!usuario) {
                res.status(404).json({ message: 'Usuario no encontrado.' });
                return;
            }

            const tokens = authService.generateTokens(usuario);
            res.json(tokens);
        } catch (error) {
            console.error('Error en refresh token:', error);
            res.status(500).json({ message: 'Error del servidor.' });
        }
    }

    /**
     * Logout user
     */
    async logout(req: Request, res: Response): Promise<void> {
        // Client should delete tokens
        // Server can blacklist refresh token if implemented
        res.json({ message: 'Logout exitoso.' });
    }

    /**
     * Get current user profile
     */
    async getMe(req: Request, res: Response): Promise<void> {
        try {
            const userId = (req as any).user.id_usuario;
            const usuario = await usuarioRepository.findById(userId);

            if (!usuario) {
                res.status(404).json({ message: 'Usuario no encontrado.' });
                return;
            }

            // Remove password from response
            const { contrasena, ...usuarioSinPassword } = usuario;

            res.json(usuarioSinPassword);
        } catch (error) {
            console.error('Error obteniendo perfil:', error);
            res.status(500).json({ message: 'Error del servidor.' });
        }
    }

    /**
     * Forgot password - Request password reset
     */
    async forgotPassword(req: Request, res: Response): Promise<void> {
        try {
            const { email } = req.body;

            const usuario = await usuarioRepository.findByEmail(email);
            if (!usuario) {
                // Don't reveal if email exists
                res.json({ message: 'Si el email existe, se enviará un correo de recuperación.' });
                return;
            }

            // TODO: Generate reset token and send email
            // For now, mock implementation
            res.json({ message: 'Correo de recuperación enviado (mock).' });
        } catch (error) {
            console.error('Error en forgot password:', error);
            res.status(500).json({ message: 'Error del servidor.' });
        }
    }

    /**
     * Reset password with token
     */
    async resetPassword(req: Request, res: Response): Promise<void> {
        try {
            const { token, nuevaContrasena } = req.body;

            // TODO: Verify token and update password
            // For now, mock implementation
            res.json({ message: 'Contraseña restablecida exitosamente (mock).' });
        } catch (error) {
            console.error('Error en reset password:', error);
            res.status(500).json({ message: 'Error del servidor.' });
        }
    }
}
