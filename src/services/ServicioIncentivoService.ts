import { ServicioIncentivoRepository } from '../repositories/ServicioIncentivoRepository';
import { ServicioIncentivo } from '../models/ServicioIncentivo';
import { ServicioIncentivoData, ServicioTipo } from '../types';

export class ServicioIncentivoService {
    private servicioRepository: ServicioIncentivoRepository;

    constructor(servicioRepository: ServicioIncentivoRepository) {
        this.servicioRepository = servicioRepository;
    }

    /**
     * Obtiene todos los servicios
     */
    async obtenerTodos(): Promise<ServicioIncentivo[]> {
        return await this.servicioRepository.findAll();
    }

    /**
     * Obtiene un servicio por ID
     */
    async obtenerPorId(id: number): Promise<ServicioIncentivo | null> {
        return await this.servicioRepository.findById(id);
    }

    /**
     * Obtiene servicios disponibles
     */
    async obtenerDisponibles(): Promise<ServicioIncentivo[]> {
        return await this.servicioRepository.findDisponibles();
    }

    /**
     * Obtiene servicios por tipo
     */
    async obtenerPorTipo(tipo: ServicioTipo): Promise<ServicioIncentivo[]> {
        return await this.servicioRepository.findByTipo(tipo);
    }

    /**
     * Obtiene servicios asignados a una empresa
     */
    async obtenerPorEmpresa(empresaId: number): Promise<ServicioIncentivo[]> {
        return await this.servicioRepository.findByEmpresa(empresaId);
    }

    /**
     * Crea un nuevo servicio
     */
    async crear(data: Partial<ServicioIncentivoData>): Promise<ServicioIncentivo> {
        // Validar datos obligatorios
        if (!data.tipo) {
            throw new Error('El tipo de servicio es obligatorio');
        }

        if (!data.nombre || data.nombre.trim().length === 0) {
            throw new Error('El nombre es obligatorio');
        }

        return await this.servicioRepository.create(data);
    }

    /**
     * Actualiza un servicio
     */
    async actualizar(id: number, data: Partial<ServicioIncentivoData>): Promise<ServicioIncentivo | null> {
        const servicioExistente = await this.servicioRepository.findById(id);
        if (!servicioExistente) {
            throw new Error('Servicio no encontrado');
        }

        // Validar nombre si se está actualizando
        if (data.nombre !== undefined && (!data.nombre || data.nombre.trim().length === 0)) {
            throw new Error('El nombre es obligatorio');
        }

        return await this.servicioRepository.update(id, data);
    }

    /**
     * Elimina un servicio
     */
    async eliminar(id: number): Promise<boolean> {
        const servicioExistente = await this.servicioRepository.findById(id);
        if (!servicioExistente) {
            throw new Error('Servicio no encontrado');
        }

        return await this.servicioRepository.delete(id);
    }

    /**
     * Asigna un servicio a una empresa
     */
    async asignarAEmpresa(servicioId: number, empresaId: number, notas?: string): Promise<boolean> {
        // Verificar que el servicio existe
        const servicio = await this.servicioRepository.findById(servicioId);
        if (!servicio) {
            throw new Error('Servicio no encontrado');
        }

        // Verificar disponibilidad
        if (!servicio.verificarDisponibilidad()) {
            throw new Error('El servicio no está disponible');
        }

        // Asignar el servicio
        return await this.servicioRepository.asignarAEmpresa(servicioId, empresaId, notas);
    }

    /**
     * Activa un servicio
     */
    async activar(id: number): Promise<ServicioIncentivo | null> {
        const servicio = await this.servicioRepository.findById(id);
        if (!servicio) {
            throw new Error('Servicio no encontrado');
        }

        servicio.activar();
        return await this.servicioRepository.update(id, { disponibilidad: true });
    }

    /**
     * Desactiva un servicio
     */
    async desactivar(id: number): Promise<ServicioIncentivo | null> {
        const servicio = await this.servicioRepository.findById(id);
        if (!servicio) {
            throw new Error('Servicio no encontrado');
        }

        servicio.desactivar();
        return await this.servicioRepository.update(id, { disponibilidad: false });
    }
}
