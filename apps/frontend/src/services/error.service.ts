import { isAxiosError } from "axios";

function handleError(error: unknown) {
    if (error instanceof Error) {
        return error.message;
    }

    if (isAxiosError(error)) {
        return error.response?.data?.message ?? error.message ?? "Something went wrong!!";
    }

    if (typeof error === "string") {
        return error;
    }

    return "Something went wrong";
}

export { handleError };
