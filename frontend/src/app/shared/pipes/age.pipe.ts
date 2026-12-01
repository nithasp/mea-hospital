import { Subscription } from "rxjs";
import { take } from "rxjs/operators";
import moment, { Moment } from "moment";

import { ChangeDetectorRef, Inject, OnDestroy, Optional, Pipe, PipeTransform } from "@angular/core";
import { TRANSLOCO_LANG, TranslocoService } from "@jsverse/transloco";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { getDateDiff } from "@shared/functions/date.functions";
import { isNullOrUndefined } from "@shared/functions/utility.functions";

@Pipe({
	name: "age",
	standalone: true,
	pure: false
})
export class AgePipe implements PipeTransform, OnDestroy {
	displayFormat = AgeDisplayFormatEnum.FULL;

	private lastValue: string | null = "";
	private lastKey: string | Date | Moment | undefined;
	private listenToLangChange?: boolean;
	private subscription: Subscription | null = null;

	constructor(
		private translocoService: TranslocoService,
		@Optional() @Inject(TRANSLOCO_LANG) private providerLang: string | null,
		private cdr: ChangeDetectorRef
	) {
		this.listenToLangChange = this.shouldListenToLangChanges(this.translocoService, this.providerLang);
	}

	transform(
		dateInfo: string | null | undefined,
		ageOnDate: string | Date | Moment | null = null,
		displayFormat: AgeDisplayFormatEnum = AgeDisplayFormatEnum.FULL
	): string {
		if (!dateInfo) {
			return "";
		}
		// let date: string | Date | Dayjs = formatDateTime(dateInfo, DATE_FORMAT);

		let now = moment();
		if (ageOnDate) {
			now = moment(ageOnDate);
		}

		let date: Moment | string = moment(dateInfo);

		const { year, month, days } = getDateDiff(date);

		if (date === this.lastKey) {
			return this.lastValue || "";
		}

		this.lastKey = date;
		this.displayFormat = displayFormat;
		this.unsubscribe();

		this.subscription = this.translocoService.langChanges$
			.pipe(this.listenOrNotOperator(this.listenToLangChange))
			.subscribe((activeLang: unknown) => {
				if (typeof date !== "string" && !date.isValid()) {
					this.updateValue(0, 0, 0, activeLang as string, this.displayFormat);
				} else {
					this.updateValue(year, month, days, activeLang as string, this.displayFormat);
				}
			});

		if (typeof date !== "string" && !date.isValid()) {
			return "0";
		}

		return this.lastValue || "";
	}

	ngOnDestroy() {
		this.unsubscribe();
	}

	private translateKey(key: string, lang: string): string {
		return this.translocoService.translate<string>(`common.${key}`, {}, lang);
	}

	private updateValue(years: number, months: number, days: number, activeLang: string, displayFormat: number) {
		this.lastValue = this.resolveValue(years, months, days, activeLang, displayFormat);
		this.cdr.markForCheck();
	}

	private resolveValue(
		years: number,
		months: number,
		days: number,
		activeLanguage: string,
		displayFormat: number
	): string | null {
		if (!activeLanguage || (isNullOrUndefined(years) && isNullOrUndefined(months) && isNullOrUndefined(days))) {
			return null;
		}
		return this.getAge(years, months, days, activeLanguage, displayFormat);
	}

	private getAge(years: number, months: number, days: number, activeLanguage: string, displayFormat: number) {
		if (displayFormat == AgeDisplayFormatEnum.YEAR_ONLY) {
			return `${years}`;
		} else if (displayFormat == AgeDisplayFormatEnum.YEAR_WITH_SUFFIX) {
			return `${years}y`;
		} else if (displayFormat === AgeDisplayFormatEnum.NONE) {
			return `${years} ${months} ${days}`;
		} else if (displayFormat === AgeDisplayFormatEnum.SHORT) {
			return this.getShortFormatValue(years, months, days);
		} else if (displayFormat === AgeDisplayFormatEnum.FULL) {
			const yearLabel = this.translateKey(`year${this.isPlural(years)}`, activeLanguage);
			const monthLabel = this.translateKey(`month${this.isPlural(months)}`, activeLanguage);
			const dayLabel = this.translateKey(`day${this.isPlural(days)}`, activeLanguage);
			let result = "";
			result += `${years} ${yearLabel}`;
			result += ` ${months} ${monthLabel}`;
			result += ` ${days} ${dayLabel}`;
			return result;
		}
		return null;
	}

	private listenOrNotOperator(listenToLangChange?: boolean) {
		return listenToLangChange ? (source: any) => source : take(1);
	}

	private getShortFormatValue(years: number, months: number, days: number): string {
		let result = "";
		result += `${years}y`;
		result += ` ${months}m`;
		result += ` ${days}d`;
		return result;
	}

	private isPlural(value: number): string {
		return value > 1 ? "s" : "";
	}

	private shouldListenToLangChanges(service: TranslocoService, lang: string | null) {
		const [hasStatic] = this.getPipeValue(lang, "static");
		if (hasStatic === false) {
			// If we didn't get 'lang|static' check if it's set in the global level
			return service.config.reRenderOnLangChange;
		}
		// We have 'lang|static' so don't listen to lang changes
		return false;
	}

	private getPipeValue(str: string | null, value: string, char = "|"): [boolean, string | undefined] {
		if (typeof str === "string") {
			const splitted = str.split(char);
			const lastItem = splitted.pop();
			return lastItem === value ? [true, splitted.toString()] : [false, lastItem];
		}

		return [false, ""];
	}

	private unsubscribe() {
		if (this.subscription) {
			this.subscription.unsubscribe();
		}
	}
}
