import { CommonModule } from "@angular/common";
import { NgModule } from "@angular/core";
import { ReactiveFormsModule } from "@angular/forms";
import { MatDialogModule } from "@angular/material/dialog";
import { HeaderModule } from "@layout/header/header.module";
import { PageModule } from "@layout/page/page.module";
import { PageLayoutsModule } from "@layout/page-layouts/page-layouts.module";
import { TranslocoModule } from "@jsverse/transloco";
import { AddressBlockModule } from "@shared/components/feature/address-block/address-block.module";
import { ContactPersonBlockModule } from "@shared/components/feature/contact-person-block/contact-person-block.module";
import { EntityUpdatedAtInfoComponent } from "@shared/components/wrapper/entity-updated-at-info/entity-updated-at-info.component";
import { ErrorHandlerComponent } from "@shared/components/wrapper/error-handler/error-handler.component";
import { ImgCropperModule } from "@shared/components/wrapper/img-cropper/img-cropper.module";
import { MasterSelectComponent } from "@shared/components/wrapper/master-select/master-select.component";
import { CommonDatePipe } from "@shared/pipes/common-date.pipe";
import { CommonDateTimePipe } from "@shared/pipes/common-date-time.pipe";
import { IsEmptyPipe } from "@shared/pipes/is-empty.pipe";
import { CompanyHttpService } from "@shared/services/local-services/http/company-http.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { BlockInfoComponent } from "@ui/blocks/block-info/block-info.component";
import { BreadcrumbComponent } from "@ui/breadcrumb/breadcrumb.component";
import { ButtonComponent } from "@ui/button/button.component";
import { CardComponent } from "@ui/cards/card/card.component";
import { CardInnerComponent } from "@ui/cards/card-inner/card-inner.component";
import { ChipSetComponent } from "@ui/chips/chip-set/chip-set.component";
import { InputDateComponent } from "@ui/controls/input-date/input-date.component";
import { InputRadioComponent } from "@ui/controls/input-radio/input-radio.component";
import { InputTextComponent } from "@ui/controls/input-text/input-text.component";
import { InputTextareaComponent } from "@ui/controls/input-textarea/input-textarea.component";
import { ModalComponent } from "@ui/dialogs/modal/modal.component";
import { IconComponent } from "@ui/icon/icon.component";
import { ImgPlaceholderComponent } from "@ui/img-placeholder/img-placeholder.component";
import { LoaderContentComponent } from "@ui/loaders/loader-content/loader-content.component";
import { TextInfoComponent } from "@ui/text/text-info/text-info.component";

import { CompanyBasicInfoModalComponent } from "./company-basic-info-modal/company-basic-info-modal.component";
import { CompanyHisInstallationModalComponent } from "./company-his-installation-modal/company-his-installation-modal.component";
import { CompanySiteDetailsModalComponent } from "./company-site-details-modal/company-site-details-modal.component";
import { CompanyDetailsComponent } from "./company-details.component";
import { CompanySetupRoutingModule } from "./company-setup-routing.module";

@NgModule({
	declarations: [
		CompanyDetailsComponent,
		CompanyBasicInfoModalComponent,
		CompanyHisInstallationModalComponent,
		CompanySiteDetailsModalComponent
	],
	imports: [
		CommonModule,
		CompanySetupRoutingModule,
		TranslocoModule,
		PageLayoutsModule,
		HeaderModule,
		PageModule,
		ErrorHandlerComponent,
		CommonDatePipe,
		IsEmptyPipe,
		CommonDateTimePipe,
		ReactiveFormsModule,
		// UI Components
		MatDialogModule,
		CardComponent,
		CardInnerComponent,
		BlockInfoComponent,
		TextInfoComponent,
		InputTextComponent,
		InputTextareaComponent,
		ButtonComponent,
		InputDateComponent,
		ImgCropperModule,
		IconComponent,
		ChipSetComponent,
		LoaderContentComponent,
		AddressBlockModule,
		ContactPersonBlockModule,
		ContactPersonBlockModule,
		InputRadioComponent,
		ImgPlaceholderComponent,
		BreadcrumbComponent,
		ModalComponent,
		EntityUpdatedAtInfoComponent,
		MasterSelectComponent
	],
	providers: [CompanyWrapperService, CompanyHttpService]
})
export class CompanySetupModule {}
