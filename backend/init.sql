DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS sales;

CREATE TABLE employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  department VARCHAR(100),
  joining_date DATE,
  status VARCHAR(20) DEFAULT 'Active'
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100),
  qty INT DEFAULT 0,
  price DECIMAL(10,2) DEFAULT 0
);

-- Sales table (each sale row references a product)
CREATE TABLE sales (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  qty INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  total DECIMAL(12,2) GENERATED ALWAYS AS (qty * unit_price) VIRTUAL,
  sold_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

INSERT INTO employees (name, email, department, joining_date) VALUES
('Khubaib Ahmed', 'khubaib@gmail.com', 'Data Analysis', '2024-10-15'),
('Uma Stafford', 'uma@example.com', 'HR', '2023-06-01'),
('Thomas Goodman', 'thomas@example.com', 'Engineering', '2022-09-12');

INSERT INTO products (name, sku, qty, price) VALUES
('Wireless Mouse', 'WM-100', 120, 12.50),
('Mechanical Keyboard', 'MK-220', 60, 72.00),
('27\" Monitor', 'MON-27', 30, 199.99),
('USB-C Cable', 'USB-01', 500, 5.99),
('Laptop Stand', 'LS-10', 40, 29.99);

-- Sample sales: recent rows (vary dates for day/month)
INSERT INTO sales (product_id, qty, unit_price, sold_at) VALUES
(1, 3, 12.50, NOW() - INTERVAL 2 HOUR),
(2, 1, 72.00, NOW() - INTERVAL 5 HOUR),
(1, 2, 12.50, NOW() - INTERVAL 1 HOUR),
(3, 1, 199.99, NOW() - INTERVAL 1 DAY),
(4, 10, 5.99, NOW() - INTERVAL 10 DAY),
(5, 2, 29.99, NOW() - INTERVAL 3 HOUR),
(2, 3, 72.00, NOW() - INTERVAL 20 HOUR),
(1, 1, 12.50, NOW() - INTERVAL 30 MINUTE),
(4, 5, 5.99, NOW() - INTERVAL 3 HOUR);
