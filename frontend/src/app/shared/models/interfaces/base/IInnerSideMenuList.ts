import { Observable } from "rxjs";

export interface IInnerSideMenuList {
	title: Observable<string>;
	link: string;
	pathMatch?: string;
	isDynamic?: boolean;
	isDisabled?: boolean;
}
