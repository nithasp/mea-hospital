import { async } from "rxjs";

import { Component, EventEmitter, Input, Output } from "@angular/core";
import { FormControl } from "@angular/forms";
import { TranslocoModule } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { SelectComponent } from "@ui/controls/select/select.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ControlSize } from "@ui/shared-resources/computed-types/controls.type";

@Component({
	standalone: true,
	selector: "app-master-select",
	templateUrl: "./master-select.component.html",
	imports: [SelectComponent, TranslocoModule],
	styleUrls: ["./master-select.component.scss"]
})
export class MasterSelectComponent extends BaseComponent {
	//list of enum key in includedKeys like : [AddressTypeEnum.HEADQUARTER, AddressTypeEnum.BILLING, AddressTypeEnum.MAILING, AddressTypeEnum.OTHER]
	@Input() includedKeys: Array<any> | "all" = "all";
	@Input() control: FormControl = new FormControl<any>(null);
	@Input() chipData: Array<AutoCompleteOption<any>> = [];
	@Input() type: MasterDataEnum;
	@Input() language: TranslationLanguageEnum;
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

	@Output() selectionChanged = new EventEmitter<Array<AutoCompleteOption<any>> | AutoCompleteOption<any>>();

	constructor(private autocompleteService: AutocompleteService) {
		super();
	}

	masterData = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(this.type, pageConfig, this.includedKeys, this.language);
	};

	selectChange(data: Array<AutoCompleteOption<any>> | AutoCompleteOption<any>) {
		this.selectionChanged.emit(data);
	}

	protected readonly async = async;
}
