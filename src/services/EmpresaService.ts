import { EmpresaRepository } from '../repositories/EmpresaRepository';
import { Empresa } from '../models/Empresa';
import { EmpresaData } from '../types';

export class EmpresaService {
    private empresaRepository: EmpresaRepository;

    constructor(empresaRepository: EmpresaRepository) {
        this.empresaRepository = empresaRepository;
    }

    /**
     * Obtiene todas las empresas
     */
    /**
     * Obtiene todas las empresas
     */
    async obtenerTodas(filters: any = {}, page: number = 1, limit: number = 20): Promise<{ empresas: Empresa[], total: number }> {
        return await this.empresaRepository.findWithFilters(filters, page, limit);
    }

    /**
     * Obtiene una empresa por ID
     */
    async obtenerPorId(id: number): Promise<Empresa | null> {
        return await this.empresaRepository.findById(id);
    }

    /**
     * Crea una nueva empresa con validaciones
     */
    async crear(data: Partial<EmpresaData>): Promise<Empresa> {
        // Validar CUIT
        if (!data.cuit) {
            throw new Error('El CUIT es obligatorio');
        }

        if (!Empresa.validarCUIT(data.cuit)) {
            throw new Error('El CUIT proporcionado no es válido');
        }

        // Verificar que el CUIT no exista
        const empresaExistente = await this.empresaRepository.findByCuit(data.cuit);
        if (empresaExistente) {
            throw new Error('Ya existe una empresa con ese CUIT');
        }

        // Validar razón social
        if (!data.razonSocial || data.razonSocial.trim().length === 0) {
            throw new Error('La razón social es obligatoria');
        }

        // Validar rubro
        if (!data.rubro || data.rubro.trim().length === 0) {
            throw new Error('El rubro es obligatorio');
        }

        // Validar dotación
        if (data.masculino !== undefined && data.masculino < 0) {
            throw new Error('La dotación masculina no puede ser negativa');
        }

        if (data.femenino !== undefined && data.femenino < 0) {
            throw new Error('La dotación femenina no puede ser negativa');
        }

        // Validar consumos
        if (data.consumoEnergia !== undefined && data.consumoEnergia < 0) {
            throw new Error('El consumo de energía no puede ser negativo');
        }

        if (data.consumoAgua !== undefined && data.consumoAgua < 0) {
            throw new Error('El consumo de agua no puede ser negativo');
        }

        // Crear la empresa
        return await this.empresaRepository.create(data);
    }

    /**
     * Actualiza una empresa
     */
    async actualizar(id: number, data: Partial<EmpresaData>): Promise<Empresa | null> {
        // Verificar que la empresa existe
        const empresaExistente = await this.empresaRepository.findById(id);
        if (!empresaExistente) {
            throw new Error('Empresa no encontrada');
        }

        // Si se está actualizando el CUIT, validarlo
        if (data.cuit) {
            if (!Empresa.validarCUIT(data.cuit)) {
                throw new Error('El CUIT proporcionado no es válido');
            }

            // Verificar que no exista otra empresa con ese CUIT
            const otraEmpresa = await this.empresaRepository.findByCuit(data.cuit);
            if (otraEmpresa && otraEmpresa.id !== id) {
                throw new Error('Ya existe otra empresa con ese CUIT');
            }
        }

        // Validar dotación
        if (data.masculino !== undefined && data.masculino < 0) {
            throw new Error('La dotación masculina no puede ser negativa');
        }

        if (data.femenino !== undefined && data.femenino < 0) {
            throw new Error('La dotación femenina no puede ser negativa');
        }

        // Validar consumos
        if (data.consumoEnergia !== undefined && data.consumoEnergia < 0) {
            throw new Error('El consumo de energía no puede ser negativo');
        }

        if (data.consumoAgua !== undefined && data.consumoAgua < 0) {
            throw new Error('El consumo de agua no puede ser negativo');
        }

        return await this.empresaRepository.update(id, data);
    }

    /**
     * Elimina una empresa
     */
    async eliminar(id: number): Promise<boolean> {
        const empresaExistente = await this.empresaRepository.findById(id);
        if (!empresaExistente) {
            throw new Error('Empresa no encontrada');
        }

        return await this.empresaRepository.delete(id);
    }

    /**
     * Obtiene empresas por rubro
     */
    async obtenerPorRubro(rubro: string): Promise<Empresa[]> {
        return await this.empresaRepository.findByRubro(rubro);
    }

    /**
     * Obtiene empresas exportadoras
     */
    async obtenerExportadoras(): Promise<Empresa[]> {
        return await this.empresaRepository.findExportadoras();
    }

    /**
     * Obtiene estadísticas de empresas
     */
    async obtenerEstadisticas(): Promise<{
        total: number;
        porRubro: Record<string, number>;
        exportadoras: number;
        importadoras: number;
        consumoEnergiaTotal: number;
        consumoAguaTotal: number;
        dotacionTotal: number;
    }> {
        const empresas = await this.empresaRepository.findAll();

        const stats = {
            total: empresas.length,
            porRubro: {} as Record<string, number>,
            exportadoras: 0,
            importadoras: 0,
            consumoEnergiaTotal: 0,
            consumoAguaTotal: 0,
            dotacionTotal: 0
        };

        empresas.forEach(empresa => {
            // Contar por rubro
            stats.porRubro[empresa.rubro] = (stats.porRubro[empresa.rubro] || 0) + 1;

            // Contar exportadoras e importadoras
            if (empresa.esExportadora()) {
                stats.exportadoras++;
            }
            if (empresa.esImportadora()) {
                stats.importadoras++;
            }

            // Sumar consumos
            const consumo = empresa.consumoTotal();
            stats.consumoEnergiaTotal += consumo.energia;
            stats.consumoAguaTotal += consumo.agua;

            // Sumar dotación
            stats.dotacionTotal += empresa.dotacionTotal;
        });

        return stats;
    }

    /**
     * Valida o invalida una empresa
     */
    async validar(id: number, validado: boolean): Promise<Empresa> {
        const empresa = await this.empresaRepository.findById(id);
        if (!empresa) {
            throw new Error('Empresa no encontrada');
        }

        return await this.empresaRepository.update(id, { validado } as any) as Empresa;
    }
}
