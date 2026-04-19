exports.up = `
INSERT INTO usuarios (nombre, correo, contraseña, telefono, activo, eliminado) VALUES
('Juan Pérez', 'juan.perez@correo.com', 'password123', '1234567890', 1, 0),
('María González', 'maria.gonzalez@correo.com', 'password456', '9876543210', 1, 0),
('Carlos López', 'carlos.lopez@correo.com', 'password789', '5551234567', 1, 0);
`;

exports.down = `
DELETE FROM usuarios WHERE correo IN ('juan.perez@correo.com', 'maria.gonzalez@correo.com', 'carlos.lopez@correo.com');
`;