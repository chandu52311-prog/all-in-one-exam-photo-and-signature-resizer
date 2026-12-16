from pathlib import Path
import unittest
from release_preview import check
from screen_candidates import recalculate


class Preview(unittest.TestCase):
    def test_allowlist(self):
        assets=check()
        self.assertTrue({'manifest.json','sw.js','ads.txt','js/results.js','vendor/pdf.worker.min.js'}<=assets)
        for file in ['data/pyq-review.json','admin.html','registry.json','supabase-migration.sql','TASKS.md','js/job-alerts.js']:
            self.assertNotIn(file,assets)
        for asset in assets:
            self.assertFalse(set(Path(asset).parts)&{'batches','tests','screenshots','.git','crawler','.github'})
            self.assertNotIn(Path(asset).suffix,{'.sql','.sqlite','.py','.pdf','.yml'})

    def test_screening(self):
        self.assertAlmostEqual(recalculate('[Test #12] Calculate the simple interest on ₹2,575 at 8% per annum for 4 years.'),824)
        self.assertIsNone(recalculate('Find the next term in 7, 8, 9'))
        self.assertEqual(recalculate('Complete the arithmetic sequence: 7, 11, 15'),19)
