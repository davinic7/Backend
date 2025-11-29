import { ParqueIndustrialData, Coordenadas } from '../types';

/**
 * Clase que representa un Parque Industrial
 */
export class ParqueIndustrial {
    public id?: number;
    public nombre: string;
    public ubicacion?: string;
    public superficie?: number; // en hectáreas
    public infraestructura?: string;
    public coordenadas?: Coordenadas;
    public createdAt?: Date;
    public updatedAt?: Date;

    constructor(data: ParqueIndustrialData) {
        this.id = data.id;
        this.nombre = data.nombre;
        this.ubicacion = data.ubicacion;
        this.superficie = data.superficie;
        this.infraestructura = data.infraestructura;
        this.coordenadas = data.coordenadas;
        this.createdAt = data.createdAt;
        this.updatedAt = data.updatedAt;
    }

    /**
     * Valida que la superficie sea positiva
     */
    public validarSuperficie(): boolean {
        if (this.superficie === undefined) return true;
        return this.superficie > 0;
    }

    /**
     * Valida que las coordenadas estén en el rango correcto
     */
    public static validarCoordenadas(coordenadas: Coordenadas): boolean {
        const { lat, lng } = coordenadas;
        return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
    }

    /**
     * Obtiene una descripción resumida del parque
     */
    public obtenerResumen(): string {
        let resumen = `${this.nombre}`;
        if (this.ubicacion) {
            resumen += ` - ${this.ubicacion}`;
        }
        if (this.superficie) {
            resumen += ` (${this.superficie} ha)`;
        }
        return resumen;
    }

    /**
     * Convierte la instancia a un objeto plano
     */
    public toJSON(): ParqueIndustrialData {
        return {
            id: this.id,
            nombre: this.nombre,
            ubicacion: this.ubicacion,
            superficie: this.superficie,
            infraestructura: this.infraestructura,
            coordenadas: this.coordenadas,
            createdAt: this.createdAt,
            updatedAt: this.updatedAt
        };
    }
}
