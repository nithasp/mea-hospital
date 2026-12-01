import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { MatFormFieldModule } from "@angular/material/form-field";
import { MatInputModule } from "@angular/material/input";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { ContactPersonFormModalComponent } from "@shared/components/feature/contact-person-block/contact-person-form-modal/contact-person-form-modal.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { ContactPersonFormComponent } from "./contact-person-form/contact-person-form.component";
import { ContactPersonBlockComponent } from "./contact-person-block.component";

@NgModule({
	declarations: [ContactPersonFormComponent, ContactPersonFormModalComponent, ContactPersonBlockComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		MatFormFieldModule,
		MatInputModule,
		InputTextComponent,
		InputTelComponent,
		MatDialogModule,
		ButtonComponent,
		BlockInfoComponent,
		CardInnerComponent,
		IsEmptyPipe,
		TextInfoComponent,
		IconComponent,
		MatMenuModule,
		ProgressStatusWrapperComponent,
		LoaderContentComponent,
		ModalComponent,
		FormActionWrapperComponent,
		MasterSelectComponent
	],
	providers: [ProgressStatusWrapperService],
	exports: [ContactPersonBlockComponent]
})
export class ContactPersonBlockModule {}
