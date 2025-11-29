import { NoticiaProyectoData, NoticiaEstado } from '../types';

/**
 * Clase que representa una Noticia o Proyecto
 */
export class NoticiaProyecto {
    public id?: number;
    public titulo: string;
    public fecha: Date;
    public descripcion: string;
    public estado: NoticiaEstado;
    public empresaId: number;
    public validadoPor?: number;
    public fechaValidacion?: Date;
    public motivoRechazo?: string;
    public createdAt?: Date;
    public updatedAt?: Date;

    constructor(data: NoticiaProyectoData) {
        this.id = data.id;
        this.titulo = data.titulo;
        this.fecha = data.fecha;
        this.descripcion = data.descripcion;
        this.estado = data.estado || 'pendiente';
        this.empresaId = data.empresaId;
        this.validadoPor = data.validadoPor;
        this.fechaValidacion = data.fechaValidacion;
        this.motivoRechazo = data.motivoRechazo;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    /**
     * Publica la noticia (solo si está validada)
     */
    public publicar(): boolean {
        if (this.estado !== 'validado') {
            throw new Error('Solo se pueden publicar noticias validadas');
        }
        return true;
    }

    /**
     * Valida la noticia (acción del admin)
     */
    public validar(adminId: number): void {
        if (this.estado !== 'pendiente') {
            throw new Error('Solo se pueden validar noticias pendientes');
        }

        this.estado = 'validado';
        this.validadoPor = adminId;
        this.fechaValidacion = new Date();
        this.motivoRechazo = undefined;
    }

    /**
     * Rechaza la noticia (acción del admin)
     */
    public rechazar(adminId: number, motivo: string): void {
        if (this.estado !== 'pendiente') {
            throw new Error('Solo se pueden rechazar noticias pendientes');
        }

        if (!motivo || motivo.trim().length === 0) {
            throw new Error('Debe proporcionar un motivo de rechazo');
        }

        this.estado = 'rechazado';
        this.validadoPor = adminId;
        this.fechaValidacion = new Date();
        this.motivoRechazo = motivo;
    }

    /**
     * Archiva la noticia (cambia estado a rechazado sin motivo específico)
     */
    public archivar(): void {
        if (this.estado === 'validado') {
            throw new Error('No se pueden archivar noticias ya validadas');
        }
        this.estado = 'rechazado';
        if (!this.motivoRechazo) {
            this.motivoRechazo = 'Archivado';
        }
    }

    /**
     * Verifica si la noticia está pendiente de validación
     */
    public estaPendiente(): boolean {
        return this.estado === 'pendiente';
    }

    /**
     * Verifica si la noticia está validada
     */
    public estaValidada(): boolean {
        return this.estado === 'validado';
    }

    /**
     * Verifica si la noticia fue rechazada
     */
    public estaRechazada(): boolean {
        return this.estado === 'rechazado';
    }

    /**
     * Valida que la noticia tenga los datos mínimos requeridos
     */
    public validarDatos(): boolean {
        if (!this.titulo || this.titulo.trim().length === 0) {
            throw new Error('El título es obligatorio');
        }

        if (!this.descripcion || this.descripcion.trim().length === 0) {
            throw new Error('La descripción es obligatoria');
        }

        if (this.titulo.length > 255) {
            throw new Error('El título no puede exceder 255 caracteres');
        }

        return true;
    }

    /**
     * Permite a la empresa editar la noticia (solo si está pendiente o rechazada)
     */
    public puedeEditar(): boolean {
        return this.estado === 'pendiente' || this.estado === 'rechazado';
    }

    /**
     * Convierte la instancia a un objeto plano
     */
    public toJSON(): NoticiaProyectoData {
        return {
            id: this.id,
            titulo: this.titulo,
            fecha: this.fecha,
            descripcion: this.descripcion,
            estado: this.estado,
            empresaId: this.empresaId,
            validadoPor: this.validadoPor,
            fechaValidacion: this.fechaValidacion,
            motivoRechazo: this.motivoRechazo,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}
