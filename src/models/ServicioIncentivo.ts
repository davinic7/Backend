import { ServicioIncentivoData, ServicioTipo } from '../types';

/**
 * Clase que representa un Servicio o Incentivo
 */
export class ServicioIncentivo {
    public id?: number;
    public tipo: ServicioTipo;
    public nombre: string;
    public descripcion?: string;
    public disponibilidad: boolean;
    public requisitos?: string;
    public createdAt?: Date;
    public updatedAt?: Date;

    constructor(data: ServicioIncentivoData) {
        this.id = data.id;
        this.tipo = data.tipo;
        this.nombre = data.nombre;
        this.descripcion = data.descripcion;
        this.disponibilidad = data.disponibilidad !== undefined ? data.disponibilidad : true;
        this.requisitos = data.requisitos;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    /**
     * Verifica si el servicio está disponible para asignación
     */
    public verificarDisponibilidad(): boolean {
        return this.disponibilidad === true;
    }

    /**
     * Marca el servicio como disponible
     */
    public activar(): void {
        this.disponibilidad = true;
    }

    /**
     * Marca el servicio como no disponible
     */
    public desactivar(): void {
        this.disponibilidad = false;
    }

    /**
     * Verifica si se puede asignar a una empresa
     * En el futuro se pueden agregar más validaciones
     */
    public puedeAsignarAEmpresa(): boolean {
        return this.verificarDisponibilidad();
    }

    /**
     * Obtiene una descripción del tipo de servicio
     */
    public obtenerDescripcionTipo(): string {
        const descripciones: Record<ServicioTipo, string> = {
            incentivo_fiscal: 'Incentivo Fiscal',
            capacitacion: 'Capacitación',
            asistencia_tecnica: 'Asistencia Técnica',
            financiamiento: 'Financiamiento',
            otro: 'Otro'
        };
        return descripciones[this.tipo] || 'Desconocido';
    }

    /**
     * Convierte la instancia a un objeto plano
     */
    public toJSON(): ServicioIncentivoData {
        return {
            id: this.id,
            tipo: this.tipo,
            nombre: this.nombre,
            descripcion: this.descripcion,
            disponibilidad: this.disponibilidad,
            requisitos: this.requisitos,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}
