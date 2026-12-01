import { Observable } from "rxjs";

import { TemplateRef } from "@angular/core";

export interface ITab {
	id?: number | string;
	label$?: Observable<string>;
	labelTemplate?: TemplateRef<any>;
	contentTemplate: TemplateRef<any>;
}
