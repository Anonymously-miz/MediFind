import Joi from "joi";

// 1. schema for creating a new order

const createOrderSchema = Joi.object({
    pharmacyId: Joi.string().required(),
    drugId: Joi.string().required(),
    quantity: Joi.number().integer().min(1).required(),
    note: Joi.string().max(200).optional()
}).required();

// schema for updating order status

const updateOrderStatusSchema = Joi.object({
    status: Joi.string().valid("pending", "confirmed", "ready", "picked_up", "cancelled").required()
}).required();

// middleware function that uses the schema

export const validateCreateOrder = (req, res, next) => {
    const { error } = createOrderSchema.validate(req.body);

    if (error){
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();
};

// middleware function for status

export const validateUpdateOrderStatus = (req, res, next) => {
    const { error } = updateOrderStatusSchema.validate(req.body);

    if (error){
        return res.status(400).json({
            message: error.details[0].message
        });
    };

    next();
};

