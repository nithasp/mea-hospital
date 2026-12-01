import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatRippleModule } from "@angular/material/core";
import { MatDialogModule } from "@angular/material/dialog";
import { MatListModule } from "@angular/material/list";
import { MatMenuModule } from "@angular/material/menu";
import { MatTooltipModule } from "@angular/material/tooltip";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressFormComponent } from "@shared/components/feature/address-block/address-form/address-form.component";
import { AddressFormModalComponent } from "@shared/components/feature/address-block/address-form-modal/address-form-modal.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { ProgressStatusWrapperService } from "@shared/services/local-services/wrapper/progress-status-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputSlideToggleComponent } from "@ui/controls/input-slide-toggle/input-slide-toggle.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

import { AddressCardComponent } from "./address-card/address-card.component";
import { AddressBlockComponent } from "./address-block.component";

@NgModule({
	declarations: [AddressFormComponent, AddressFormModalComponent, AddressBlockComponent, AddressCardComponent],
	imports: [
		CommonModule,
		TranslocoModule,
		ReactiveFormsModule,
		InputTextComponent,
		PopoverModule,
		IsEmptyPipe,
		MatDialogModule,
		ButtonComponent,
		BlockInfoComponent,
		IconComponent,
		CardInnerComponent,
		ChipSetComponent,
		MatMenuModule,
		InputRadioComponent,
		MatRippleModule,
		ProgressStatusWrapperComponent,
		LoaderContentComponent,
		MatListModule,
		ModalComponent,
		FormActionWrapperComponent,
		MasterSelectComponent,
		SelectComponent,
		AddressTranslationPipe,
		InputSlideToggleComponent,
		TextBadgeComponent,
		MatTooltipModule
	],
	providers: [ProgressStatusWrapperService, NIDCardReaderService],
	exports: [AddressBlockComponent, AddressFormComponent]
})
export class AddressBlockModule {}
