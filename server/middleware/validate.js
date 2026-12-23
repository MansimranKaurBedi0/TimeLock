// Checks the request body against a Zod schema. Routes then use req.valid,
// which holds only the expected fields with the expected types.
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {})
    if (!result.success) {
      return res.status(400).json({ error: result.error.issues[0].message })
    }
    req.valid = result.data
    next()
  }
}
