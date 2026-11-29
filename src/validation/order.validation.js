import joi from "joi";

// 1. schema for creating a new order

const createOrderSchema = joi.object({
    pharmacyId: joi.string().required(),
    drugId: joi.string().required(),
    quantity: joi.number().integer().min(1).required(),
    note: joi.string().max(200).optional()
});

// schema for updating order status

const updateOrderStatusSchema = joi.object({
    status: joi.string().valid("pending", "confirmed", "ready", "pickedUp", "cancelled").required()
});

// middleware function that uses the schema

const validateCreateOrder = (req, res, next) => {
    const { error } = createOrderSchema.validate(req.body);

    if (error){
        return res.status(400).json({
            message: error.details[0].message
        });
    }

    next();
};

// middleware function for status

const validateUpdateOrderStatus = (req, res, next) => {
    const { error } = updateOrderStatusSchema.validate(req.body);

    if (error){
        return res.status(400).json({
            message: error.details[0].message
        });
    };

    next();
};

module.exports= {
    validateCreateOrder,
    validateUpdateOrderStatus
}