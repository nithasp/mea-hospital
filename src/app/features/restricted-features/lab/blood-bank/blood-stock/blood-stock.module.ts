import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { MatRadioModule } from "@angular/material/radio";
import { TranslocoModule } from "@jsverse/transloco";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { FiltersComboComponent } from "@shared/components/wrapper/filters-combo/filters-combo.component";
import { PageFiltersComponent } from "@shared/components/wrapper/page-filters/page-filters.component";
import { PersonComponent } from "@shared/components/wrapper/person/person.component";
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { LabBloodStockHttpService } from "@shared/services/local-services/http/lab-blood-stock-http.service";
import { LabBloodStockWrapperService } from "@shared/services/local-services/wrapper/lab-blood-stock-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputCheckboxComponent } from "@ui/controls/input-checkbox/input-checkbox.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { DialogComponent } from "@ui/dialogs/dialog/dialog.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { FlagComponent } from "@ui/flag/flag.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { GenericTableModule } from "@ui/tables/generic-table/generic-table.module";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { NotesDialogComponent } from "../shared/notes-dialog/notes-dialog.component";

import { BloodReserveComponent } from "./blood-reserve/blood-reserve.component";
import { BloodStockCreateComponent } from "./blood-stock-create/blood-stock-create.component";
import { BloodStockListComponent } from "./blood-stock-list/blood-stock-list.component";
import { FilterComboHelper } from "./blood-stock-list/blood-stock-list-filter-combo.helper";
import { BloodStockComponent } from "./blood-stock.component";
import { BloodStockRoutingModule } from "./blood-stock-routing.module";

@NgModule({
	declarations: [BloodStockComponent, BloodStockListComponent, BloodStockCreateComponent, BloodReserveComponent],
	providers: [LabBloodStockWrapperService, LabBloodStockHttpService, FilterComboHelper],
	imports: [
		CommonModule,
		BloodStockRoutingModule,
		TranslocoModule,
		ErrorHandlerComponent,
		CardComponent,
		PageFiltersComponent,
		ButtonComponent,
		IconComponent,
		GenericTableModule,
		ChipStatusComponent,
		MatMenuModule,
		LoaderContentComponent,
		MatDialogModule,
		ModalComponent,
		DialogComponent,
		ReactiveFormsModule,
		MatRadioModule,
		InputRadioComponent,
		BlockInfoComponent,
		InputSlideToggleComponent,
		TextInfoComponent,
		SelectComponent,
		InputTextComponent,
		PopoverModule,
		InputCheckboxComponent,
		ChipSetComponent,
		InputDateComponent,
		InputTextareaComponent,
		UpdateAtInfoV2Component,
		FlagComponent,
		FiltersComboComponent,
		NotesDialogComponent,
		PersonComponent
	]
})
export class BloodStockModule {}
