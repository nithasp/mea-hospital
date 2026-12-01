import { map, Observable } from "rxjs";

import { HttpParams } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { setFilter } from "@shared/functions/form.functions";
import { IBaseV2, IDataV2 } from "@shared/models/interfaces/base/IBaseV2";
import { IIncomeType } from "@shared/models/interfaces/http/IIncomeType";
import { IUploadedFiles } from "@shared/models/interfaces/http/IUploadedFile";
import { BaseGatewayHttpService } from "@shared/services/global-services/base/base-gateway-http.service";

@Injectable()
export class BulkUploadHttpService {
	constructor(private baseGatewayHttpService: BaseGatewayHttpService) {}

	getUploadedFiles(filters: any): Observable<IDataV2<IUploadedFiles>> {
		return this.baseGatewayHttpService
			.get<IBaseV2<IDataV2<IUploadedFiles>>>(`bulk_upload`, setFilter(filters))
			.pipe(map(response => response.data));
	}

	uploadFile<T>(endPoint: string, data: FormData, params: any, customPath?: string): Observable<any> {
		params.fileUpload = true;
		let httpParams = new HttpParams();
		Object.keys(params).map((k: any) => {
			httpParams = httpParams.set(k, params[k]);
		});
		return this.baseGatewayHttpService
			.uploadFile<IBaseV2<any>>(`${endPoint}${customPath ? "/" + customPath : ""}`, data, params)
			.pipe(map(response => response));
	}

	deleteUploadedRecords(moduleName: string, fileId: number, tempIds: number[]): Observable<IIncomeType> {
		return this.baseGatewayHttpService
			.delete<IBaseV2<IIncomeType>>(`bulk_upload/${moduleName}/${fileId}`, tempIds)
			.pipe(map(response => response.data));
	}

	postToMain(moduleName: string, fileId: number): Observable<any> {
		return this.baseGatewayHttpService.patch<IBaseV2<any>>(`bulk_upload/${fileId}`, {}).pipe(map(response => response));
	}

	downloadTemplate(moduleName: string): Observable<any> {
		return this.baseGatewayHttpService
			.getXlsx(`template`, setFilter({ module: moduleName }))
			.pipe(map(response => response));
	}

	getDocuments(mimeType: string, moduleName: string): Observable<Blob> {
		return this.baseGatewayHttpService.getDocument(mimeType, `template`, setFilter({ module: moduleName }));
	}

  getUploadedFilesCustomized(filters: any, customPath?: string): Observable<IDataV2<IUploadedFiles>> {
    return this.baseGatewayHttpService
      .get<IBaseV2<IDataV2<IUploadedFiles>>>(`${customPath}`, setFilter(filters))
      .pipe(map(response => response.data));
  }

  getDocumentsCustomized(mimeType: string, customPath: string = 'template'): Observable<Blob> {
		return this.baseGatewayHttpService.postBlob(customPath);
	}

  uploadFileCustomized<T>(customPath:string, data:FormData, params: any): Observable<any> {
		params.fileUpload = true;
		let httpParams = new HttpParams();
		Object.keys(params).map((k: any) => {
			httpParams = httpParams.set(k, params[k]);
		});
		return this.baseGatewayHttpService
			.uploadFile<IBaseV2<any>>(`${customPath}`, data, params)
			.pipe(map(response => response));
	}

}
