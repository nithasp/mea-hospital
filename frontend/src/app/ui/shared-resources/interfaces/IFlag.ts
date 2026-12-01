import { FlagSize } from "@ui/flag/flag.type";
import { Status } from "../computed-types/status.type";
import { TemplateRef } from "@angular/core";
import { Observable } from "rxjs";

export interface IFlag {
	id: string | number;
	title?: string;
	title$?: Observable<string>;
	status?: Status;
	icon?: string;
	size?: FlagSize;
	classTitle?: string;
	isBold?: boolean;
	isCustomContent?: boolean;
	isClosable?: boolean;
	flagBodyContent?: TemplateRef<any>;
	titleCtaTemplate?: TemplateRef<any>;
}
