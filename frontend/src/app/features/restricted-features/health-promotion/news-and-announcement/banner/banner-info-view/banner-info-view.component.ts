import { Component, Input, OnInit } from "@angular/core";
import { FormGroup } from "@angular/forms";
import { TRANSLOCO_SCOPE } from "@jsverse/transloco";
import { ImageMutiList } from "@shared/components/wrapper/upload-image/upload-image.component";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { IStatus } from "../../../core/interfaces/http/IStatus";
import { BannerForm } from "../../../core/models/forms/banner.form";
import { convertDateTimeToBuddhistFormat } from "@shared/functions";
import { DAYJS_DATE_FORMAT_SLASH } from "@shared/constants/date-time";

@Component({
  selector: 'app-banner-info-view',
  templateUrl: './banner-info-view.component.html',
  styleUrls: ['./banner-info-view.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "healthPromotion" }]
})

export class BannerInfoViewComponent {
	@Input() formGroupBanner: FormGroup<BannerForm>;
	@Input() statusOptions: AutoCompleteOption<IStatus>[] = [];
	@Input() pictureImages: ImageMutiList[] = [];

	renderStatusName(status: number) {
		const findData = this.statusOptions.find(e => e.id === status);
		if (findData) {
			return findData.value as string;
		}
		return "";
	}

  convertDateTimeToBuddhistFormat(dateValue: Date) {
    return  convertDateTimeToBuddhistFormat(dateValue, DAYJS_DATE_FORMAT_SLASH)
  }
}
