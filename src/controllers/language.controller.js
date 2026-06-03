import { Connection } from "promise-mysql";
import {getConnection} from "./../database/database";

// 1. POST /categorias (Crear categoría)
export const crearCategoria = async (req, res) => {
    const { nombre, descripcion } = req.body;
    if (!nombre) {
        return res.status(400).json({ error: 'El nombre es obligatorio' });
    }
    try {
        const connection = await getConnection();
        const result = await connection.query(
            'INSERT INTO categorias (nombre, descripcion) VALUES (?, ?)',
            [nombre, descripcion || null]
        );
        res.status(201).json({ id: result.insertId, nombre, descripcion });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 2. GET /categorias (Obtener todas)
export const obtenerCategorias = async (req, res) => {
    try {
        const connection = await getConnection();
        const rows = await connection.query('SELECT * FROM categorias');
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 3. GET /categorias/:id (Obtener por ID + Productos)
export const obtenerCategoriaPorId = async (req, res) => {
    const { id } = req.params;
    try {
        const connection = await getConnection();
        const categoriaRows = await connection.query('SELECT * FROM categorias WHERE id = ?', [id]);
        
        if (categoriaRows.length === 0) {
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }

        const productosRows = await connection.query('SELECT * FROM productos WHERE categoria_id = ?', [id]);
        const categoria = categoriaRows[0];
        categoria.productos = productosRows;

        res.json(categoria);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 4. PATCH /categorias/:id (Actualizar por ID)
export const actualizarCategoria = async (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion } = req.body;
    try {
        const connection = await getConnection();
        const exist = await connection.query('SELECT * FROM categorias WHERE id = ?', [id]);
        if (exist.length === 0) {
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }
        const nuevoNombre = nombre !== undefined ? nombre : exist[0].nombre;
        const nuevaDescripcion = descripcion !== undefined ? descripcion : exist[0].descripcion;

        await connection.query(
            'UPDATE categorias SET nombre = ?, descripcion = ? WHERE id = ?',
            [nuevoNombre, nuevaDescripcion, id]
        );
        res.json({ message: 'Categoría actualizada con éxito' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

// 5. DELETE /categorias/:id (Eliminar categoría y productos)
export const eliminarCategoria = async (req, res) => {
    const { id } = req.params;
    try {
        const connection = await getConnection();
        await connection.query('DELETE FROM productos WHERE categoria_id = ?', [id]);
        const result = await connection.query('DELETE FROM categorias WHERE id = ?', [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Categoría no encontrada' });
        }
        res.json({ message: 'Categoría y productos eliminados correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

export const methods = {
    getLanguages: obtenerCategorias,       
    getLanguage: obtenerCategoriaPorId,    
    addLanguage: crearCategoria,           
    updateLanguage: actualizarCategoria,  
    deleteLanguage: eliminarCategoria      
};
