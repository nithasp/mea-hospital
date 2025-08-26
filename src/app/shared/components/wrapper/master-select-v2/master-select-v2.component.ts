import { Component, EventEmitter, Input, Output, TemplateRef } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ControlSize } from "@ui/shared-resources/computed-types/controls.type";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { map } from "rxjs";

@Component({
	standalone: true,
	selector: "app-master-select-v2",
	templateUrl: "./master-select-v2.component.html",
	imports: [SelectComponent, TranslocoModule],
	styleUrls: ["./master-select-v2.component.scss"]
})
export class MasterSelectV2Component extends BaseComponent {
	@Input() control: FormControl = new FormControl<any>(null);
	@Input() chipData: Array<AutoCompleteOption<any>> = [];
	@Input() type: EnumTypesApiEnum;
	@Input() placeholder: string | null;
	@Input() label: string;
	@Input() classRoot: string;
	@Input() headerText: string | null = "";
	@Input() elementId: string;
	@Input() isRequired: boolean = false;
	@Input() isAsyncData: boolean = true;
	@Input() isPaginatedData: boolean = true;
	@Input() isSearchable = false;
	@Input() isMultiple: boolean = false;
	@Input() isReset = false;
	@Input() isDisabled: boolean = false;
	@Input() isSubscript: boolean = true;
	@Input() size: ControlSize = "md";
	@Input() isInline = false;
	@Input() notFoundText = "";
	@Input() options: Array<AutoCompleteOption<any>> = [];
	@Input() optionTemplateRef!: TemplateRef<any> | null;
	@Input() optionGroupTemplateRef!: TemplateRef<any> | null;
	@Input() labelTemplateRef!: TemplateRef<any>;
	@Input() headerTemplateRef!: TemplateRef<any>;
	@Input() footerTemplateRef!: TemplateRef<any>;

	@Output() selectionChanged = new EventEmitter<Array<AutoCompleteOption<any>> | AutoCompleteOption<any> | any>();

	constructor(private _sharedWrapperService: SharedWrapperService) {
		super();
	}

	masterData = (pageConfig: ICommonFilters) => {
		return this._sharedWrapperService.getEnumType({ enum_type: this.type }).pipe(map(res => ({ content: res } as any)));;
	};

	selectChange(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.selectionChanged.emit(data);
	}
}
