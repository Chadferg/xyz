/**
 * 01800 Stock Table Component for Operations Stock Management
 * Following ConstructAI React patterns and naming conventions
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Table, Button, Form, Badge } from "react-bootstrap";

const StockTable = ({ 
    stockData = [], 
    onEdit, 
    onDelete, 
    onSelectionChange,
    searchTerm = ""
}) => {
    const [selectedItems, setSelectedItems] = useState([]);
    const [sortConfig, setSortConfig] = useState({
        key: null,
        direction: 'asc'
    });

    // Filter stock data based on search term
    const filteredData = useMemo(() => {
        if (!searchTerm) return stockData;
        
        const term = searchTerm.toLowerCase();
        return stockData.filter(item => 
            item.name.toLowerCase().includes(term) ||
            item.category.toLowerCase().includes(term) ||
            item.supplier.toLowerCase().includes(term) ||
            item.location.toLowerCase().includes(term)
        );
    }, [stockData, searchTerm]);

    // Sort filtered data
    const sortedData = useMemo(() => {
        if (!sortConfig.key) return filteredData;

        return [...filteredData].sort((a, b) => {
            let aValue = a[sortConfig.key];
            let bValue = b[sortConfig.key];

            // Handle different data types
            if (sortConfig.key === 'quantity' || sortConfig.key === 'price') {
                aValue = Number(aValue);
                bValue = Number(bValue);
            } else if (sortConfig.key === 'lastRestocked') {
                aValue = new Date(aValue);
                bValue = new Date(bValue);
            } else {
                aValue = String(aValue).toLowerCase();
                bValue = String(bValue).toLowerCase();
            }

            if (aValue < bValue) {
                return sortConfig.direction === 'asc' ? -1 : 1;
            }
            if (aValue > bValue) {
                return sortConfig.direction === 'asc' ? 1 : -1;
            }
            return 0;
        });
    }, [filteredData, sortConfig]);

    // Handle sort
    const handleSort = useCallback((key) => {
        let direction = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    }, [sortConfig]);

    // Handle individual item selection
    const handleItemSelection = useCallback((itemId, checked) => {
        let newSelectedItems;
        if (checked) {
            newSelectedItems = [...selectedItems, itemId];
        } else {
            newSelectedItems = selectedItems.filter(id => id !== itemId);
        }
        
        setSelectedItems(newSelectedItems);
        if (onSelectionChange) {
            onSelectionChange(newSelectedItems);
        }
    }, [selectedItems, onSelectionChange]);

    // Handle select all
    const handleSelectAll = useCallback((checked) => {
        let newSelectedItems = [];
        if (checked) {
            newSelectedItems = sortedData.map(item => item.id);
        }
        
        setSelectedItems(newSelectedItems);
        if (onSelectionChange) {
            onSelectionChange(newSelectedItems);
        }
    }, [sortedData, onSelectionChange]);

    // Clear selection when data changes
    useEffect(() => {
        setSelectedItems([]);
        if (onSelectionChange) {
            onSelectionChange([]);
        }
    }, [stockData, onSelectionChange]);

    // Get sort indicator
    const getSortIndicator = (key) => {
        if (sortConfig.key !== key) return '';
        return sortConfig.direction === 'asc' ? ' ↑' : ' ↓';
    };

    // Check if item has low stock
    const isLowStock = (quantity) => quantity < 50;
    const isCriticalStock = (quantity) => quantity < 20;

    const allSelected = sortedData.length > 0 && selectedItems.length === sortedData.length;
    const someSelected = selectedItems.length > 0 && selectedItems.length < sortedData.length;

    return (
        <div className="stock-table-container">
            <div className="table-responsive">
                <Table striped bordered hover>
                    <thead>
                        <tr>
                            <th style={{ width: '40px' }}>
                                <Form.Check
                                    type="checkbox"
                                    checked={allSelected}
                                    ref={input => {
                                        if (input) input.indeterminate = someSelected;
                                    }}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                />
                            </th>
                            <th 
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleSort('name')}
                            >
                                Item Name{getSortIndicator('name')}
                            </th>
                            <th 
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleSort('category')}
                            >
                                Category{getSortIndicator('category')}
                            </th>
                            <th 
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleSort('quantity')}
                            >
                                Quantity{getSortIndicator('quantity')}
                            </th>
                            <th 
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleSort('price')}
                            >
                                Unit Price{getSortIndicator('price')}
                            </th>
                            <th>Location</th>
                            <th>Supplier</th>
                            <th 
                                style={{ cursor: 'pointer' }}
                                onClick={() => handleSort('lastRestocked')}
                            >
                                Last Restocked{getSortIndicator('lastRestocked')}
                            </th>
                            <th style={{ width: '120px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {sortedData.length === 0 ? (
                            <tr>
                                <td colSpan="9" className="text-center text-muted py-4">
                                    {stockData.length === 0 ? 'No stock items available' : 'No items match your search'}
                                </td>
                            </tr>
                        ) : (
                            sortedData.map((item) => (
                                <tr key={item.id}>
                                    <td>
                                        <Form.Check
                                            type="checkbox"
                                            checked={selectedItems.includes(item.id)}
                                            onChange={(e) => handleItemSelection(item.id, e.target.checked)}
                                        />
                                    </td>
                                    <td>{item.name}</td>
                                    <td>{item.category}</td>
                                    <td>
                                        <div className="d-flex align-items-center">
                                            <span className={`me-2 ${
                                                isCriticalStock(item.quantity) ? 'text-danger fw-bold' : 
                                                isLowStock(item.quantity) ? 'text-warning fw-bold' : ''
                                            }`}>
                                                {item.quantity}
                                            </span>
                                            {isCriticalStock(item.quantity) && (
                                                <Badge bg="danger" className="ms-1">Critical</Badge>
                                            )}
                                            {isLowStock(item.quantity) && !isCriticalStock(item.quantity) && (
                                                <Badge bg="warning" className="ms-1">Low</Badge>
                                            )}
                                        </div>
                                    </td>
                                    <td>${Number(item.price).toFixed(2)}</td>
                                    <td>{item.location}</td>
                                    <td>{item.supplier}</td>
                                    <td>{item.lastRestocked}</td>
                                    <td>
                                        <div className="d-flex gap-1">
                                            <Button
                                                size="sm"
                                                variant="outline-primary"
                                                onClick={() => {
                                                    // For now, just log the view action
                                                    console.log(`Viewing item: ${item.name}`);
                                                    // TODO: Implement proper view handler
                                                }}
                                                title="View details"
                                            >
                                                <i className="bi bi-eye"></i>
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline-secondary"
                                                onClick={() => onEdit && onEdit(item.id)}
                                                title="Edit item"
                                            >
                                                <i className="bi bi-pencil"></i>
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline-danger"
                                                onClick={() => onDelete && onDelete(item.id)}
                                                title="Delete item"
                                            >
                                                <i className="bi bi-trash"></i>
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </Table>
            </div>

            {selectedItems.length > 0 && (
                <div className="mt-2">
                    <small className="text-muted">
                        {selectedItems.length} item{selectedItems.length !== 1 ? 's' : ''} selected
                    </small>
                </div>
            )}
        </div>
    );
};

export default StockTable;
