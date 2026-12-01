import { BehaviorSubject } from "rxjs";

import { Injectable } from "@angular/core";

@Injectable({
	providedIn: "root" // Ensures global availability
})
export class ReportsLanguageService {
	private selectedLanguageSource = new BehaviorSubject<any>(null);
	selectedLanguage$ = this.selectedLanguageSource.asObservable();

	setSelectedLanguage(language: any) {
		this.selectedLanguageSource.next(language);
	}

	resetLanguage() {
		this.selectedLanguageSource.next({ name: "english", flagIcon: "flags-en", value: "en" });
	}
}
