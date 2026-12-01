// ETT FEL SOM VET VILKEN STATUSKOD DET SKA BLI. Felhanteraren läser status. (F5)

type StatusError = Error & { status: number };

export const httpError = (status: number, message: string) => {
    const error = new Error(message) as StatusError;
    error.status = status;
    return error;
};