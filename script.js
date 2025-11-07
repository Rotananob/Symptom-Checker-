// script.js

document.addEventListener('DOMContentLoaded', function() {
    const symptomForm = document.getElementById('symptom-form');
    const symptomsListEl = document.getElementById('symptoms-list');
    const diagnosisResultsEl = document.getElementById('diagnosis-results');

    // 1. រចនាសម្ព័ន្ធទិន្នន័យជំងឺ (Disease Database) - បង្កើនទិន្នន័យ
    const medicalDatabase = {
        'ជំងឺផ្តាសាយធម្មតា': {
            symptoms: ['ក្អក', 'ហៀរសំបោរ', 'ឈឺបំពង់ក', 'អស់កម្លាំង', 'ឈឺក្បាល'],
            requiredCount: 3, // តម្រូវឱ្យមានរោគសញ្ញាយ៉ាងតិច 3
            advice: 'សូមសម្រាកឲ្យបានគ្រប់គ្រាន់ និងញ៉ាំទឹកឲ្យបានច្រើន។ អាចប្រើថ្នាំបំបាត់ការឈឺចាប់ធម្មតា។'
        },
        'គ្រុនផ្តាសាយធំ (Flu)': {
            symptoms: ['ក្តៅខ្លួន', 'ឈឺក្បាល', 'ឈឺបំពង់ក', 'អស់កម្លាំង', 'ឈឺសាច់ដុំ', 'ញាក់'],
            requiredCount: 4, // តម្រូវឱ្យមានរោគសញ្ញាយ៉ាងតិច 4
            advice: 'អាការៈអាចធ្ងន់ធ្ងរជាងផ្តាសាយធម្មតា។ គួរតាមដានសីតុណ្ហភាព និងពិគ្រោះជាមួយគ្រូពេទ្យ បើក្តៅខ្លួនខ្លាំង។'
        },
        'ពុលចំណីអាហារ': {
            symptoms: ['ឈឺពោះ', 'ក្អួត', 'រាគរូស', 'ចង្អោរ'],
            requiredCount: 2,
            advice: 'រក្សារាងកាយឲ្យមានជាតិទឹកគ្រប់គ្រាន់ (ORS)។ ទៅពេទ្យភ្លាមបើមានសញ្ញាខ្វះជាតិទឹកធ្ងន់ធ្ងរ។',
            isHighRisk: true
        },
        'ជំងឺសើស្បែក (Dermatitis)': {
            symptoms: ['កន្ទួល', 'រមាស់', 'ស្បែកក្រហម', 'ស្បែកស្ងួត'],
            requiredCount: 3,
            advice: 'អាចជាអាឡែហ្ស៊ីស្បែក ឬរលាក។ ព្យាយាមកំណត់មូលហេតុ និងប្រើក្រែមបំបាត់រមាស់។'
        },
        'ការឈឺក្បាលប្រកាំង (Migraine)': {
            symptoms: ['ឈឺក្បាល', 'ចង្អោរ', 'មិនស្រួលនៅលើក្បាល', 'ក្អួត'],
            requiredCount: 2,
            advice: 'ជៀសវាងពីពន្លឺខ្លាំង និងសំឡេងរំខាន។ ប្រើថ្នាំតាមការណែនាំរបស់គ្រូពេទ្យ។'
        },
        'ស្ថានភាពបន្ទាន់ (ឈឺទ្រូង)': {
            symptoms: ['ឈឺទ្រូង', 'ដង្ហើមខ្លី', 'អស់កម្លាំង', 'វិលមុខ'],
            requiredCount: 2,
            advice: '**នេះជាសញ្ញាគួរឲកត់សម្គាល់។ សូមស្វែងរកជំនួយសង្គ្រោះបន្ទាន់ឬទៅពិភាក្សាជាមួយពេទ្យ! ព្រោះការពារកុំឲមានគ្រោះថ្នាក់ថ្ងៃមុខ**',
            isHighRisk: true
        }
    };
    
    // បញ្ជីរោគសញ្ញាទាំងអស់ដែលត្រូវបង្ហាញ (ដើម្បីកុំឲ្យមានការស្ទួន)
    const allSymptoms = [...new Set(
        Object.values(medicalDatabase).flatMap(disease => disease.symptoms)
    )].sort(); // តម្រៀបតាមអក្ខរក្រម

    // 2. មុខងារបង្កើត Checkbox នៅលើ HTML (Dynamic Generation)
    function renderSymptomsCheckboxes() {
        symptomsListEl.innerHTML = '';
        allSymptoms.forEach(symptom => {
            const inputId = symptom.replace(/\s/g, '_'); // ប្តូរ space ទៅជា _ សម្រាប់ ID
            
            const html = `
                <input type="checkbox" id="${inputId}" name="symptoms" value="${symptom}">
                <label for="${inputId}">${symptom}</label>
            `;
            symptomsListEl.innerHTML += html;
        });
    }

    // ហៅមុខងារដើម្បីបង្ហាញ Checkbox
    renderSymptomsCheckboxes();

    // 3. មុខងារវិភាគនៅពេលចុច Submit
    symptomForm.addEventListener('submit', function(e) {
        e.preventDefault(); 
        
        // យក symptom ដែលអ្នកប្រើប្រាស់បានជ្រើសរើស
        const selectedSymptoms = Array.from(document.querySelectorAll('input[name="symptoms"]:checked'))
            .map(checkbox => checkbox.value);

        diagnosisResultsEl.innerHTML = ''; // លុបលទ្ធផលចាស់

        if (selectedSymptoms.length === 0) {
            diagnosisResultsEl.innerHTML = '<p class="no-match">សូមជ្រើសរើសរោគសញ្ញាណាមួយដើម្បីវិភាគ។</p>';
            return;
        }

        let matchesFound = false;

        // វិភាគរោគសញ្ញាដោយផ្ទៀងផ្ទាត់ជាមួយ Database
        for (const [disease, data] of Object.entries(medicalDatabase)) {
            let symptomCount = 0;
            
            // រាប់ចំនួនរោគសញ្ញាដែលត្រូវគ្នា
            data.symptoms.forEach(requiredSymptom => {
                if (selectedSymptoms.includes(requiredSymptom)) {
                    symptomCount++;
                }
            });

            // បង្ហាញលទ្ធផលបើចំនួនត្រូវតាមលក្ខខណ្ឌ (requiredCount)
            if (symptomCount >= data.requiredCount) {
                matchesFound = true;
                
                const diagnosisItem = document.createElement('div');
                diagnosisItem.classList.add('diagnosis-item');
                
                if (data.isHighRisk) {
                    diagnosisItem.classList.add('high-risk');
                }

                const matchPercentage = Math.round((symptomCount / data.symptoms.length) * 100);

                diagnosisItem.innerHTML = `
                    <strong>ការសង្ស័យ: ${disease} (${matchPercentage}%)</strong>
                    <p><strong>អនុសាសន៍:</strong> ${data.advice}</p>
                    <p style="font-size: 0.8em; color: #6c757d;">(ត្រូវគ្នា ${symptomCount} រោគសញ្ញា ក្នុងចំណោមតម្រូវការ ${data.requiredCount})</p>
                `;
                diagnosisResultsEl.appendChild(diagnosisItem);
            }
        }

        // បើគ្មានជំងឺណាត្រូវគ្នា
        if (!matchesFound) {
            diagnosisResultsEl.innerHTML = `
                <p class="no-match">ការវិភាគមិនទាន់អាចកំណត់ជំងឺជាក់លាក់បានទេ។សូមបន្លែមរោគសញ្ញា១ឬ២ទៀត ឬក៏ សូមតាមដានរោគសញ្ញាបន្ថែម ឬពិគ្រោះជាមួយគ្រូពេទ្យជំនាញ។</p>
            `;
        }
    });
});
