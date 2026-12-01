import type { Request , Response , NextFunction  } from "express";

export const errorMiddleware = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction 
) => {

    try{
        let error = {...err}
        error.message = err.message;

        console.error(err)

        if ( err.code === '22P02' ) {
            const message = 'invalid format'
            error = new Error(message)
            error.statusCode = 404
        }

        if ( err.code === '23505') {
            const message = 'Duplicate field value entered'
            error = new Error(message)
            error.statusCode = 400
        }

        if (
            err.code === '23502' ||
            err.code === '23514' ||
            err.code === '23503' 
        ) {

            const message = 'Validation failed'
            error = new Error(message)
            error.statusCode = 400 
        }
    }
    catch(error) {
        next(error)
    }
}

export default errorMiddleware;