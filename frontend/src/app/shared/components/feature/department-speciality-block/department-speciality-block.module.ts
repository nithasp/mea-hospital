import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { DepartmentSpecialityHttpService } from "@shared/services/local-services/http/department-speciality-http.service";
import { DepartmentSpecialityWrapperService } from "@shared/services/local-services/wrapper/department-speciality-wrapper.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { ChipStatusComponent } from "@ui/chips/chip-status/chip-status.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TableBaseComponent } from "@ui/tables/table-base/table-base.component";

import { DepartmentSpecialityFormComponent } from "./department-speciality-form/department-speciality-form.component";
import { DepartmentSpecialityFormModalComponent } from "./department-speciality-form-modal/department-speciality-form-modal.component";
import { DepartmentSpecialityTableComponent } from "./department-speciality-table/department-speciality-table.component";
import { DepartmentSpecialityBlockComponent } from "./department-speciality-block.component";

@NgModule({
	declarations: [
		DepartmentSpecialityBlockComponent,
		DepartmentSpecialityFormComponent,
		DepartmentSpecialityFormModalComponent,
		DepartmentSpecialityTableComponent
	],
	imports: [
		CommonModule,
		TranslocoModule,
		BlockInfoComponent,
		ButtonComponent,
		IconComponent,
		CardInnerComponent,
		LoaderContentComponent,
		CardComponent,
		TableBaseComponent,
		MatMenuModule,
		IsEmptyPipe,
		ProgressStatusWrapperComponent,
		ReactiveFormsModule,
		InputTextComponent,
		InputTextareaComponent,
		MatDialogModule,
		ModalComponent,
		ChipStatusComponent,
		ChipSetComponent,
		FormActionWrapperComponent
	],
	exports: [DepartmentSpecialityBlockComponent, DepartmentSpecialityTableComponent],
	providers: [DepartmentSpecialityWrapperService, DepartmentSpecialityHttpService, ProgressStatusWrapperService]
})
export class DepartmentSpecialityBlockModule {}
