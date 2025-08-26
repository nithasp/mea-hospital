/* eslint-disable prettier/prettier */
import { Injectable } from "@angular/core";
import { APP_SETTINGS } from "@shared/constants/app-settings";

import { ApiPaths } from "../models/apipaths";

@Injectable({
	providedIn: "root"
})
export class GlobalsService {
	private baseUrl = APP_SETTINGS.api_url;
	private nodeAPiPrefix = APP_SETTINGS.node_api_prefix;

	public HV_APP_ID = "HISWEB";
	public HV_APP_TITLE = "HIS WEB V1";
	public HV_APP_VERSION = "1.0.0";

	public HV_BASE_URL: string = `${this.baseUrl}${this.nodeAPiPrefix}`;
	public HV_API_PATHS: ApiPaths = {
		HV_CONTENTS_API: "cms/content",
		HV_CMS_API: "cms/page",
		HV_CATEGORY_API: "cms/category",
		UPLOAD_IMAGE_API: "cms/page/:pageName/upload-image",
		UPLOAD_FILE_API: "cms/page/:pageName/upload-file",
		UPLOAD_FILE_ICON: "cms/page/:pageName/upload-icon"
	};
}
