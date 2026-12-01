import { Observable } from "rxjs";
import { map } from "rxjs/operators";

import { Injectable } from "@angular/core";
import { IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IncomeTypeViewModal } from "@shared/models/view/income-type.view";
// import { IncomeTypePayload } from "@shared/models/payload/income-type.payload";
import { UploadedFilesViewModal } from "@shared/models/view/uploaded-files.view";

import { BulkUploadHttpService } from "../http/bulk-upload-http.service";

@Injectable()
export class BulkUploadWrapperService {
	constructor(private bulkUploadHttpService: BulkUploadHttpService) {}

	getUploadedFiles(filters: any): Observable<IDataV2<UploadedFilesViewModal>> {
		return this.bulkUploadHttpService.getUploadedFiles(filters).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => UploadedFilesViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

	uploadFile(data: FormData, params: any, customPath?: string): Observable<string | null> {
		return this.bulkUploadHttpService.uploadFile(`bulk_upload`, data, params, customPath);
	}

	downloadTemplate(moduleName: string): Observable<string | null> {
		return this.bulkUploadHttpService.downloadTemplate(moduleName).pipe(map(response => response));
	}

	deleteUploadedRecords(moduleName: string, fileId: number, tempIds: number[]): Observable<IncomeTypeViewModal> {
		return this.bulkUploadHttpService
			.deleteUploadedRecords(moduleName, fileId, tempIds)
			.pipe(map(response => IncomeTypeViewModal.mapFromHttpModel(response)));
	}

	postToMain(moduleName: string, fileId: number): Observable<IncomeTypeViewModal> {
		return this.bulkUploadHttpService.postToMain(moduleName, fileId).pipe(map(response => response));
	}

  getUploadedFilesCustomized(filters: any, customPath?: string): Observable<IDataV2<UploadedFilesViewModal>> {
		return this.bulkUploadHttpService.getUploadedFilesCustomized(filters, customPath).pipe(
			map(response => {
				if (response?.content) {
					let formattedContent = response.content.map(item => UploadedFilesViewModal.mapFromHttpModel(item));
					return { ...response, content: formattedContent };
				} else return response;
			})
		);
	}

  uploadFileCustomize(customUploadAPIPath:string, data: FormData, params: any): Observable<string | null> {
		return this.bulkUploadHttpService.uploadFileCustomized(customUploadAPIPath, data, params);
	}

}
