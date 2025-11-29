import { ParqueIndustrialRepository } from '../repositories/ParqueIndustrialRepository';
import { ParqueIndustrial } from '../models/ParqueIndustrial';
import { ParqueIndustrialData } from '../types';

export class ParqueIndustrialService {
    private parqueRepository: ParqueIndustrialRepository;

    constructor(parqueRepository: ParqueIndustrialRepository) {
        this.parqueRepository = parqueRepository;
    }

    /**
     * Obtiene todos los parques industriales
     */
    async obtenerTodos(): Promise<ParqueIndustrial[]> {
        return await this.parqueRepository.findAll();
    }

    /**
     * Obtiene un parque por ID
     */
    async obtenerPorId(id: number): Promise<ParqueIndustrial | null> {
        return await this.parqueRepository.findById(id);
    }

    /**
     * Crea un nuevo parque industrial
     */
    async crear(data: Partial<ParqueIndustrialData>): Promise<ParqueIndustrial> {
        // Validar nombre
        if (!data.nombre || data.nombre.trim().length === 0) {
            throw new Error('El nombre es obligatorio');
        }

        // Validar superficie si se proporciona
        if (data.superficie !== undefined && data.superficie <= 0) {
            throw new Error('La superficie debe ser mayor a 0');
        }

        // Validar coordenadas si se proporcionan
        if (data.coordenadas && !ParqueIndustrial.validarCoordenadas(data.coordenadas)) {
            throw new Error('Las coordenadas no son válidas');
        }

        return await this.parqueRepository.create(data);
    }

    /**
     * Actualiza un parque industrial
     */
    async actualizar(id: number, data: Partial<ParqueIndustrialData>): Promise<ParqueIndustrial | null> {
        const parqueExistente = await this.parqueRepository.findById(id);
        if (!parqueExistente) {
            throw new Error('Parque industrial no encontrado');
        }

        // Validar superficie si se está actualizando
        if (data.superficie !== undefined && data.superficie <= 0) {
            throw new Error('La superficie debe ser mayor a 0');
        }

        // Validar coordenadas si se están actualizando
        if (data.coordenadas && !ParqueIndustrial.validarCoordenadas(data.coordenadas)) {
            throw new Error('Las coordenadas no son válidas');
        }

        return await this.parqueRepository.update(id, data);
    }

    /**
     * Elimina un parque industrial
     */
    async eliminar(id: number): Promise<boolean> {
        const parqueExistente = await this.parqueRepository.findById(id);
        if (!parqueExistente) {
            throw new Error('Parque industrial no encontrado');
        }

        return await this.parqueRepository.delete(id);
    }
}
