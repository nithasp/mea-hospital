import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { FormsModule, ReactiveFormsModule } from "@angular/forms";
import { MatListModule } from "@angular/material/list";
import { MatMenuModule } from "@angular/material/menu";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { RelationContactPersonFormComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-perosn-form/relation-contact-person-form.component";
import { RelationContactPersonBlockComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-person-block.component";
import { RelationContactPersonCardComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-person-card/relation-contact-person-card.component";
import { RelationContactPersonFormModalComponent } from "@shared/components/feature/relation-contact-person-block/relation-contact-person-form-modal/relation-contact-person-form-modal.component";
import { FormActionWrapperComponent } from "@shared/components/wrapper/form-action-wrapper/form-action-wrapper.component";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { ProgressStatusWrapperComponent } from "@shared/components/wrapper/progress-status-wrapper/progress-status-wrapper.component";
import { AddressTranslationPipe } from "@shared/pipes/address-translation.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BlockInfoDetailComponent } from "@ui/blocks/block-info-detail/block-info-detail.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTelComponent } from "@ui/controls/input-tel/input-tel.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { SelectComponent } from "@ui/controls/select/select.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { PopoverModule } from "@ui/popover/popover.module";
import { TextBadgeComponent } from "@ui/text/text-badge/text-badge.component";

@NgModule({
	declarations: [
		RelationContactPersonCardComponent,
		RelationContactPersonFormComponent,
		RelationContactPersonFormModalComponent,
		RelationContactPersonBlockComponent
	],
	imports: [
		CommonModule,
		ButtonComponent,
		ChipSetComponent,
		FormActionWrapperComponent,
		FormsModule,
		IconComponent,
		InputRadioComponent,
		InputTextComponent,
		IsEmptyPipe,
		MasterSelectComponent,
		MatListModule,
		PopoverModule,
		SelectComponent,
		TranslocoModule,
		AddressBlockModule,
		BlockInfoComponent,
		LoaderContentComponent,
		CardInnerComponent,
		MatMenuModule,
		ProgressStatusWrapperComponent,
		ReactiveFormsModule,
		InputTelComponent,
		ModalComponent,
		BlockInfoDetailComponent,
		TextBadgeComponent,
		AddressTranslationPipe
	],
	exports: [
		RelationContactPersonBlockComponent,
		RelationContactPersonFormComponent,
		RelationContactPersonFormModalComponent,
		RelationContactPersonCardComponent
	]
})
export class RelationContactPersonBlockModule {}
