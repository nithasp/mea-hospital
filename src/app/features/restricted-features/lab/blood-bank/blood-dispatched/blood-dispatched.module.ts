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
import { UpdateAtInfoV2Component } from "@shared/components/wrapper/update-at-info-v2/update-at-info-v2.component";
import { LabBloodDispatchedHttpService } from "@shared/services/local-services/http/lab-blood-dispatched-http.service";
import { LabBloodStockHttpService } from "@shared/services/local-services/http/lab-blood-stock-http.service";
import { LabBloodDispatchedWrapperService } from "@shared/services/local-services/wrapper/lab-blood-dispatched-wrapper.service";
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

import { BloodDispatchedListComponent } from "./blood-dispatched-list/blood-dispatched-list.component";
import { FilterComboHelper } from "./blood-dispatched-list/blood-dispatched-list-filter-combo.helper";
import { ReturnBloodComponent } from "./return-blood/return-blood.component";
import { BloodDispatchedComponent } from "./blood-dispatched.component";
import { BloodDispatchedRoutingModule } from "./blood-dispatched-routing.module";

@NgModule({
	declarations: [BloodDispatchedComponent, BloodDispatchedListComponent, ReturnBloodComponent],
	providers: [
		LabBloodDispatchedWrapperService,
		LabBloodDispatchedHttpService,
		LabBloodStockWrapperService,
		LabBloodStockHttpService,
		FilterComboHelper
	],
	imports: [
		CommonModule,
		BloodDispatchedRoutingModule,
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
		NotesDialogComponent,
		FiltersComboComponent
	]
})
export class BloodDispatchedModule {}
