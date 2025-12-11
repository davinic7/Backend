import { NoticiaProyectoRepository } from '../repositories/NoticiaProyectoRepository';
import { NoticiaProyecto } from '../models/NoticiaProyecto';
import { NoticiaProyectoData, NoticiaEstado } from '../types';

export class NoticiaProyectoService {
    private noticiaRepository: NoticiaProyectoRepository;

    constructor(noticiaRepository: NoticiaProyectoRepository) {
        this.noticiaRepository = noticiaRepository;
    }

    /**
     * Obtiene todas las noticias
     */
    /**
     * Obtiene noticias con filtros y paginación
     */
    async obtenerTodas(filters: any = {}, page: number = 1, limit: number = 20): Promise<{ noticias: NoticiaProyecto[], total: number }> {
        return await this.noticiaRepository.findWithFilters(filters, page, limit);
    }

    /**
     * Obtiene una noticia por ID
     */
    async obtenerPorId(id: number): Promise<NoticiaProyecto | null> {
        return await this.noticiaRepository.findById(id);
    }

    /**
     * Obtiene noticias validadas (públicas)
     */
    async obtenerValidadas(): Promise<NoticiaProyecto[]> {
        return await this.noticiaRepository.findValidadas();
    }

    /**
     * Obtiene noticias pendientes de validación
     */
    async obtenerPendientes(): Promise<NoticiaProyecto[]> {
        return await this.noticiaRepository.findByEstado('pendiente');
    }

    /**
     * Obtiene noticias de una empresa
     */
    async obtenerPorEmpresa(empresaId: number): Promise<NoticiaProyecto[]> {
        return await this.noticiaRepository.findByEmpresa(empresaId);
    }

    /**
     * Crea una nueva noticia (por empresa)
     */
    async crear(data: Partial<NoticiaProyectoData>, empresaId: number): Promise<NoticiaProyecto> {
        // Validar datos obligatorios
        if (!data.titulo || data.titulo.trim().length === 0) {
            throw new Error('El título es obligatorio');
        }

        if (!data.descripcion || data.descripcion.trim().length === 0) {
            throw new Error('La descripción es obligatoria');
        }

        if (data.titulo.length > 255) {
            throw new Error('El título no puede exceder 255 caracteres');
        }

        // Crear noticia en estado pendiente
        const noticiaData: Partial<NoticiaProyectoData> = {
            ...data,
            empresaId,
            estado: 'pendiente',
            fecha: data.fecha || new Date()
        };

        return await this.noticiaRepository.create(noticiaData);
    }

    /**
     * Actualiza una noticia (solo si está pendiente o rechazada)
     */
    async actualizar(
        id: number,
        data: Partial<NoticiaProyectoData>,
        empresaId?: number
    ): Promise<NoticiaProyecto | null> {
        const noticiaExistente = await this.noticiaRepository.findById(id);
        if (!noticiaExistente) {
            throw new Error('Noticia no encontrada');
        }

        // Si es una empresa, verificar que sea su propia noticia
        if (empresaId && noticiaExistente.empresaId !== empresaId) {
            throw new Error('No tiene permisos para editar esta noticia');
        }

        // Solo se puede editar si está pendiente o rechazada
        if (!noticiaExistente.puedeEditar()) {
            throw new Error('Solo se pueden editar noticias pendientes o rechazadas');
        }

        // Validar datos si se están actualizando
        if (data.titulo !== undefined) {
            if (!data.titulo || data.titulo.trim().length === 0) {
                throw new Error('El título es obligatorio');
            }
            if (data.titulo.length > 255) {
                throw new Error('El título no puede exceder 255 caracteres');
            }
        }

        if (data.descripcion !== undefined && (!data.descripcion || data.descripcion.trim().length === 0)) {
            throw new Error('La descripción es obligatoria');
        }

        return await this.noticiaRepository.update(id, data);
    }

    /**
     * Valida una noticia (acción del admin)
     */
    async validar(id: number, adminId: number): Promise<NoticiaProyecto | null> {
        const noticia = await this.noticiaRepository.findById(id);
        if (!noticia) {
            throw new Error('Noticia no encontrada');
        }

        // Validar la noticia
        noticia.validar(adminId);

        // Actualizar en la base de datos
        return await this.noticiaRepository.update(id, {
            estado: noticia.estado,
            validadoPor: noticia.validadoPor,
            fechaValidacion: noticia.fechaValidacion
        });
    }

    /**
     * Rechaza una noticia (acción del admin)
     */
    async rechazar(id: number, adminId: number, motivo: string): Promise<NoticiaProyecto | null> {
        const noticia = await this.noticiaRepository.findById(id);
        if (!noticia) {
            throw new Error('Noticia no encontrada');
        }

        // Rechazar la noticia
        noticia.rechazar(adminId, motivo);

        // Actualizar en la base de datos
        return await this.noticiaRepository.update(id, {
            estado: noticia.estado,
            validadoPor: noticia.validadoPor,
            fechaValidacion: noticia.fechaValidacion,
            motivoRechazo: noticia.motivoRechazo
        });
    }

    /**
     * Archiva una noticia (acción del admin)
     */
    async archivar(id: number, adminId: number): Promise<NoticiaProyecto | null> {
        const noticia = await this.noticiaRepository.findById(id);
        if (!noticia) {
            throw new Error('Noticia no encontrada');
        }

        // Archivar la noticia
        noticia.archivar();

        // Actualizar en la base de datos
        return await this.noticiaRepository.update(id, {
            estado: noticia.estado,
            validadoPor: adminId,
            fechaValidacion: new Date()
        });
    }

    /**
     * Elimina una noticia (solo admin)
     */
    async eliminar(id: number): Promise<boolean> {
        const noticiaExistente = await this.noticiaRepository.findById(id);
        if (!noticiaExistente) {
            throw new Error('Noticia no encontrada');
        }

        return await this.noticiaRepository.delete(id);
    }

    /**
     * Obtiene estadísticas de noticias
     */
    async obtenerEstadisticas(): Promise<{
        total: number;
        pendientes: number;
        validadas: number;
        rechazadas: number;
    }> {
        const noticias = await this.noticiaRepository.findAll();

        return {
            total: noticias.length,
            pendientes: noticias.filter(n => n.estaPendiente()).length,
            validadas: noticias.filter(n => n.estaValidada()).length,
            rechazadas: noticias.filter(n => n.estaRechazada()).length
        };
    }
}
