/** Replaces req.body with the parsed value. A ZodError goes to the error handler. */
export const validate = (schema) => (req, res, next) => {
  req.body = schema.parse(req.body);
  next();
};
