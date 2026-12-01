import { MomentDateAdapter } from "@angular/material-moment-adapter";
import { TranslationLanguageEnum } from "@shared/enums/translation-language.enum";
import { Moment } from "moment";
import { environment } from "src/environments/environment";

export class CustomMomentDateAdapter extends MomentDateAdapter {
	override format(date: Moment, displayFormat: string): string {
		date = this.clone(date);
		if (!this.isValid(date) && !environment.production) {
			throw Error("MomentDateAdapter: Cannot format invalid date.");
		}

		return this.locale === TranslationLanguageEnum.THAI
			? this._toBuddhistYear(date, displayFormat)
			: date.format(displayFormat);
	}

	override getYearName(date: Moment): string {
		return this.locale === TranslationLanguageEnum.THAI
			? this._toBuddhistYear(date, "YYYY")
			: this.clone(date).format("YYYY");
	}

	private _toBuddhistYear(moment: Moment, format: string) {
		const christianYear = moment.format("YYYY");
		const buddhishYear = (parseInt(christianYear) + 543).toString();
		return moment
			.format(format.replace("YYYY", buddhishYear).replace("YY", buddhishYear.substring(2, 4)))
			.replace(christianYear, buddhishYear);
	}
}
