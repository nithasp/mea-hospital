import { ErrorHandler, Injectable } from "@angular/core";
import { GlobalErrorHandlerService } from "@shared/services/global-services/state/global-error-handler.service";

@Injectable({
	providedIn: "root"
})
export class ChunkLoadingErrorHandlerService implements ErrorHandler {
	constructor(private globalErrorHandlerService: GlobalErrorHandlerService) {}

	handleError(error: Error) {
		const chunkFailedMessage = /Loading chunk .+ failed/;
		if (chunkFailedMessage.test(error.message)) {
			console.error(error);
			// this.globalErrorHandlerService.setChunkLoadingError();
		} else {
			console.error(error);
		}
	}
}
