import { EmpresaData, Coordenadas } from '../types';

/**
 * Clase que representa una Empresa en el Parque Industrial
 */
export class Empresa {
    public id?: number;
    public parqueId?: number;
    public razonSocial: string;
    public rubro: string;
    public contacto?: string;
    public telefono?: string;
    public cuit: string;
    public direccion?: string;
    public fechaInstalacion?: Date;
    public dotacionTotal: number;
    public masculino: number;
    public femenino: number;
    public capacidadInstalada?: number;
    public consumoEnergia?: number;
    public consumoAgua?: number;
    public conexionRedAgua: boolean;
    public pozoAgua: boolean;
    public exporta: boolean;
    public productosExporta?: string;
    public importa: boolean;
    public productosImporta?: string;
    public coordenadas?: Coordenadas;
    public createdAt?: Date;
    public updatedAt?: Date;

    constructor(data: EmpresaData) {
        this.id = data.id;
        this.parqueId = data.parqueId;
        this.razonSocial = data.razonSocial;
        this.rubro = data.rubro;
        this.contacto = data.contacto;
        this.telefono = data.telefono;
        this.cuit = data.cuit;
        this.direccion = data.direccion;
        this.fechaInstalacion = data.fechaInstalacion;
        this.masculino = data.masculino || 0;
        this.femenino = data.femenino || 0;
        this.dotacionTotal = this.calcularDotacion();
        this.capacidadInstalada = data.capacidadInstalada;
        this.consumoEnergia = data.consumoEnergia || 0;
        this.consumoAgua = data.consumoAgua || 0;
        this.conexionRedAgua = data.conexionRedAgua || false;
        this.pozoAgua = data.pozoAgua || false;
        this.exporta = data.exporta || false;
        this.productosExporta = data.productosExporta;
        this.importa = data.importa || false;
        this.productosImporta = data.productosImporta;
        this.coordenadas = data.coordenadas;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    /**
     * Calcula la dotación total sumando masculino y femenino
     */
    public calcularDotacion(): number {
        return (this.masculino || 0) + (this.femenino || 0);
    }

    /**
     * Verifica si la empresa es exportadora
     */
    public esExportadora(): boolean {
        return this.exporta === true;
    }

    /**
     * Verifica si la empresa es importadora
     */
    public esImportadora(): boolean {
        return this.importa === true;
    }

    /**
     * Calcula el consumo total de recursos (energía + agua)
     * Retorna un objeto con los consumos
     */
    public consumoTotal(): { energia: number; agua: number; total: number } {
        const energia = this.consumoEnergia || 0;
        const agua = this.consumoAgua || 0;
        return {
            energia,
            agua,
            total: energia + agua
        };
    }

    /**
     * Valida que el CUIT tenga el formato correcto (11 dígitos)
     */
    public static validarCUIT(cuit: string): boolean {
        // Remover guiones y espacios
        const cuitLimpio = cuit.replace(/[-\s]/g, '');

        // Debe tener exactamente 11 dígitos
        if (!/^\d{11}$/.test(cuitLimpio)) {
            return false;
        }

        // Validación de dígito verificador
        const multiplicadores = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
        const digitos = cuitLimpio.split('').map(Number);
        const digitoVerificador = digitos[10];

        let suma = 0;
        for (let i = 0; i < 10; i++) {
            suma += digitos[i] * multiplicadores[i];
        }

        const resto = suma % 11;
        const digitoCalculado = resto === 0 ? 0 : resto === 1 ? 9 : 11 - resto;

        return digitoCalculado === digitoVerificador;
    }

    /**
     * Actualiza la dotación cuando cambian masculino o femenino
     */
    public actualizarDotacion(masculino?: number, femenino?: number): void {
        if (masculino !== undefined) {
            this.masculino = masculino;
        }
        if (femenino !== undefined) {
            this.femenino = femenino;
        }
        this.dotacionTotal = this.calcularDotacion();
    }

    /**
     * Convierte la instancia a un objeto plano para la base de datos
     */
    public toJSON(): EmpresaData {
        return {
            id: this.id,
            parqueId: this.parqueId,
            razonSocial: this.razonSocial,
            rubro: this.rubro,
            contacto: this.contacto,
            telefono: this.telefono,
            cuit: this.cuit,
            direccion: this.direccion,
            fechaInstalacion: this.fechaInstalacion,
            dotacionTotal: this.dotacionTotal,
            masculino: this.masculino,
            femenino: this.femenino,
            capacidadInstalada: this.capacidadInstalada,
            consumoEnergia: this.consumoEnergia,
            consumoAgua: this.consumoAgua,
            conexionRedAgua: this.conexionRedAgua,
            pozoAgua: this.pozoAgua,
            exporta: this.exporta,
            productosExporta: this.productosExporta,
            importa: this.importa,
            productosImporta: this.productosImporta,
            coordenadas: this.coordenadas,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}
