# Actualización de Reportes de Planificación y Cumplimiento - 2026-05-26

## Cambios Realizados

### 1. Reporte de Planificación
- Se integró el filtro multiselector por **Pistas**.
- Se añadió la columna **"Pista"** en las tablas de detalle diario (por Piloto y Aeronave).
- Migración de exportación CSV a **Excel (.xlsx)** utilizando la librería `xlsx`.
- Las fechas en el Excel ahora se exportan sin zona horaria (formato `YYYY-MM-DD`).

### 2. Reporte de Cumplimiento por Pistas
- **Corrección de Redondeo**: Se aplicó redondeo de 2 decimales a los campos de hectáreas (Planificadas, Ejecutadas y Diferencia) para evitar errores de precisión de punto flotante (e.g., `0.0000000000001`).
- **Lógica de Color**: Se ajustó la lógica para que valores menores a `0.01` se consideren cero y se muestren en gris, evitando que el `0.00` se pinte de rojo por residuos decimales.
- **Exportación a Excel**: 
    - Se implementó exportación con múltiples hojas.
    - Hoja **"RESUMEN"**: Contiene el resumen de cumplimiento por pistas.
    - Hoja **"DATOS"**: Contiene el detalle exhaustivo de todos los vuelos planificados.
    - Nombres de hojas normalizados y fechas formateadas sin zona horaria.
- **Exportación a PDF**: Se habilitó el botón de descarga que conecta con el nuevo endpoint del backend.

### 3. Dependencias
- Se instaló la librería `xlsx` para el manejo de archivos Excel complejos.
