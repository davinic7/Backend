export interface Coordenadas {
    lat: number;
    lng: number;
}

export interface EmpresaData {
    id?: number;
    parqueId?: number;
    razonSocial: string;
    rubro: string;
    contacto?: string;
    telefono?: string;
    cuit: string;
    direccion?: string;
    fechaInstalacion?: Date;
    dotacionTotal?: number;
    masculino?: number;
    femenino?: number;
    capacidadInstalada?: number;
    consumoEnergia?: number;
    consumoAgua?: number;
    conexionRedAgua?: boolean;
    pozoAgua?: boolean;
    exporta?: boolean;
    productosExporta?: string;
    importa?: boolean;
    productosImporta?: string;
    coordenadas?: Coordenadas;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface UsuarioData {
    id?: number;
    nombre: string;
    email: string;
    contrasenaHash?: string;
    rol: 'admin' | 'empresa' | 'visitante';
    empresaId?: number;
    activo?: boolean;
    ultimoAcceso?: Date;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ParqueIndustrialData {
    id?: number;
    nombre: string;
    ubicacion?: string;
    superficie?: number;
    infraestructura?: string;
    coordenadas?: Coordenadas;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface ServicioIncentivoData {
    id?: number;
    tipo: 'incentivo_fiscal' | 'capacitacion' | 'asistencia_tecnica' | 'financiamiento' | 'otro';
    nombre: string;
    descripcion?: string;
    disponibilidad?: boolean;
    requisitos?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export interface NoticiaProyectoData {
    id?: number;
    titulo: string;
    fecha: Date;
    descripcion: string;
    imagenUrl?: string;
    estado: 'pendiente' | 'validado' | 'rechazado' | 'archivada';
    empresaId: number;
    validadoPor?: number;
    fechaValidacion?: Date;
    motivoRechazo?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export type UserRole = 'admin' | 'empresa' | 'visitante';
export type NoticiaEstado = 'pendiente' | 'validado' | 'rechazado' | 'archivada';
export type ServicioTipo = 'incentivo_fiscal' | 'capacitacion' | 'asistencia_tecnica' | 'financiamiento' | 'otro';
