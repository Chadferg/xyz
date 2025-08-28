/**
 * 01800 Stock Management Modal Component
 * Following ConstructAI React patterns and UI standards
 */

import React, { useState, useEffect } from "react";
import { Modal, Button, Form, Row, Col, Alert, Badge } from "react-bootstrap";

const StockManagementModal = ({ 
    show, 
    onHide, 
    stockData = [], 
    onSave, 
    editingItem = null,
    modalTitle = "Stock Management"
}) => {
    const [formData, setFormData] = useState({
        id: '',
        name: '',
        category: '',
        quantity: '',
        price: '',
        location: '',
        supplier: '',
        lastRestocked: '',
        description: ''
    });
    
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Categories for dropdown
    const categories = [
        'Lubricants',
        'Tyres',
        'Scaffolding', 
        'Formwork',
        'Equipment',
        'Materials',
        'Safety Equipment',
        'Tools'
    ];

    // Reset form when modal opens/closes or editing item changes
    useEffect(() => {
        if (show) {
            if (editingItem) {
                setFormData({
                    id: editingItem.id || '',
                    name: editingItem.name || '',
                    category: editingItem.category || '',
                    quantity: editingItem.quantity || '',
                    price: editingItem.price || '',
                    location: editingItem.location || '',
                    supplier: editingItem.supplier || '',
                    lastRestocked: editingItem.lastRestocked || '',
                    description: editingItem.description || ''
                });
            } else {
                // Reset for new item
                setFormData({
                    id: '',
                    name: '',
                    category: '',
                    quantity: '',
                    price: '',
                    location: '',
                    supplier: '',
                    lastRestocked: '',
                    description: ''
                });
            }
            setErrors({});
        }
    }, [show, editingItem]);

    // Handle form input changes
    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
        
        // Clear error for this field
        if (errors[field]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[field];
                return newErrors;
            });
        }
    };

    // Validate form
    const validateForm = () => {
        const newErrors = {};

        if (!formData.name.trim()) {
            newErrors.name = 'Item name is required';
        }

        if (!formData.category) {
            newErrors.category = 'Category is required';
        }

        if (!formData.quantity || isNaN(formData.quantity) || Number(formData.quantity) < 0) {
            newErrors.quantity = 'Valid quantity is required';
        }

        if (!formData.price || isNaN(formData.price) || Number(formData.price) < 0) {
            newErrors.price = 'Valid price is required';
        }

        if (!formData.location.trim()) {
            newErrors.location = 'Location is required';
        }

        if (!formData.supplier.trim()) {
            newErrors.supplier = 'Supplier is required';
        }

        if (!formData.lastRestocked) {
            newErrors.lastRestocked = 'Last restocked date is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const itemData = {
                ...formData,
                quantity: Number(formData.quantity),
                price: Number(formData.price),
                id: editingItem ? editingItem.id : Date.now() // Simple ID generation
            };

            if (onSave) {
                await onSave(itemData);
            }

            onHide();
        } catch (error) {
            console.error('[01800] Error saving stock item:', error);
            setErrors({ submit: 'Failed to save item. Please try again.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    // Handle modal close
    const handleClose = () => {
        setFormData({
            id: '',
            name: '',
            category: '',
            quantity: '',
            price: '',
            location: '',
            supplier: '',
            lastRestocked: '',
            description: ''
        });
        setErrors({});
        onHide();
    };

    // Get stock level badge
    const getStockLevelBadge = (quantity) => {
        const qty = Number(quantity);
        if (qty < 20) {
            return <Badge bg="danger" className="ms-2">Critical</Badge>;
        } else if (qty < 50) {
            return <Badge bg="warning" className="ms-2">Low</Badge>;
        }
        return <Badge bg="success" className="ms-2">Good</Badge>;
    };

    return (
        <Modal 
            show={show} 
            onHide={handleClose} 
            size="lg"
            centered
            className="stock-management-modal"
        >
            <Modal.Header closeButton style={{ backgroundColor: '#f8f9fa' }}>
                <Modal.Title style={{ color: '#000000' }}>
                    {editingItem ? 'Edit Stock Item' : 'Add New Stock Item'}
                </Modal.Title>
            </Modal.Header>

            <Form onSubmit={handleSubmit}>
                <Modal.Body style={{ color: '#000000', backgroundColor: 'white' }}>
                    {errors.submit && (
                        <Alert variant="danger" className="mb-3">
                            {errors.submit}
                        </Alert>
                    )}

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Item Name *
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => handleInputChange('name', e.target.value)}
                                    isInvalid={!!errors.name}
                                    placeholder="Enter item name"
                                    style={{ color: '#000000' }}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.name}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Category *
                                </Form.Label>
                                <Form.Select
                                    value={formData.category}
                                    onChange={(e) => handleInputChange('category', e.target.value)}
                                    isInvalid={!!errors.category}
                                    style={{ color: '#000000' }}
                                >
                                    <option value="">Select Category</option>
                                    {categories.map(category => (
                                        <option key={category} value={category}>
                                            {category}
                                        </option>
                                    ))}
                                </Form.Select>
                                <Form.Control.Feedback type="invalid">
                                    {errors.category}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Quantity *
                                    {formData.quantity && getStockLevelBadge(formData.quantity)}
                                </Form.Label>
                                <Form.Control
                                    type="number"
                                    min="0"
                                    value={formData.quantity}
                                    onChange={(e) => handleInputChange('quantity', e.target.value)}
                                    isInvalid={!!errors.quantity}
                                    placeholder="Enter quantity"
                                    style={{ color: '#000000' }}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.quantity}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Unit Price (USD) *
                                </Form.Label>
                                <Form.Control
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    value={formData.price}
                                    onChange={(e) => handleInputChange('price', e.target.value)}
                                    isInvalid={!!errors.price}
                                    placeholder="0.00"
                                    style={{ color: '#000000' }}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.price}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Location *
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    value={formData.location}
                                    onChange={(e) => handleInputChange('location', e.target.value)}
                                    isInvalid={!!errors.location}
                                    placeholder="e.g., Warehouse A, Yard 3"
                                    style={{ color: '#000000' }}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.location}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Supplier *
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    value={formData.supplier}
                                    onChange={(e) => handleInputChange('supplier', e.target.value)}
                                    isInvalid={!!errors.supplier}
                                    placeholder="Enter supplier name"
                                    style={{ color: '#000000' }}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.supplier}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row>
                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Last Restocked Date *
                                </Form.Label>
                                <Form.Control
                                    type="date"
                                    value={formData.lastRestocked}
                                    onChange={(e) => handleInputChange('lastRestocked', e.target.value)}
                                    isInvalid={!!errors.lastRestocked}
                                    style={{ color: '#000000' }}
                                />
                                <Form.Control.Feedback type="invalid">
                                    {errors.lastRestocked}
                                </Form.Control.Feedback>
                            </Form.Group>
                        </Col>

                        <Col md={6}>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Total Value
                                </Form.Label>
                                <Form.Control
                                    type="text"
                                    value={
                                        formData.quantity && formData.price 
                                            ? `$${(Number(formData.quantity) * Number(formData.price)).toFixed(2)}`
                                            : '$0.00'
                                    }
                                    disabled
                                    style={{ color: '#000000', backgroundColor: '#f8f9fa' }}
                                />
                            </Form.Group>
                        </Col>
                    </Row>

                    <Row>
                        <Col>
                            <Form.Group className="mb-3">
                                <Form.Label style={{ color: '#000000', fontWeight: 'bold' }}>
                                    Description (Optional)
                                </Form.Label>
                                <Form.Control
                                    as="textarea"
                                    rows={3}
                                    value={formData.description}
                                    onChange={(e) => handleInputChange('description', e.target.value)}
                                    placeholder="Enter additional details about this item"
                                    style={{ color: '#000000' }}
                                />
                            </Form.Group>
                        </Col>
                    </Row>
                </Modal.Body>

                <Modal.Footer style={{ backgroundColor: '#f8f9fa' }}>
                    <Button 
                        variant="secondary" 
                        onClick={handleClose}
                        disabled={isSubmitting}
                        style={{ color: '#000000' }}
                    >
                        Cancel
                    </Button>
                    <Button 
                        type="submit"
                        disabled={isSubmitting}
                        style={{ 
                            backgroundColor: '#FFA500', 
                            borderColor: '#FFA500',
                            color: '#000000',
                            fontWeight: 'bold'
                        }}
                    >
                        {isSubmitting ? 'Saving...' : (editingItem ? 'Update Item' : 'Save Item')}
                    </Button>
                </Modal.Footer>
            </Form>
        </Modal>
    );
};

export default StockManagementModal;
