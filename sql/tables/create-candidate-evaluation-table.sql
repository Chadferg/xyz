-- Create table
CREATE TABLE IF NOT EXISTS a_01500_hr_candidate_evaluation (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_date TIMESTAMP,
  first_name TEXT,
  surname TEXT,
  full_name TEXT,
  phone TEXT,
  city TEXT,
  province_state TEXT,
  country TEXT,
  job_reference_no TEXT,
  discipline TEXT,
  email TEXT,
  educational TEXT,
  job_history TEXT,
  skills TEXT,
  summarize TEXT,
  vote NUMERIC,
  consideration TEXT
);

-- Insert test data
INSERT INTO a_01500_hr_candidate_evaluation (
  submission_date, first_name, surname, full_name, phone, city, province_state, country,
  job_reference_no, discipline, email, educational, job_history, skills,
  summarize, vote, consideration
) VALUES
  (NOW(), 'John', 'Doe', 'John Doe', '1234567890', 'Johannesburg', 'Gauteng', 'South Africa',
   'REF001', 'Engineering', 'john.doe@example.com', 'BSc Computer Science',
   '5 years software development', 'JavaScript, React, Node.js',
   'Experienced software engineer', 1, 'Strong candidate'),
   
  (NOW(), 'Jane', 'Smith', 'Jane Smith', '0987654321', 'Cape Town', 'Western Cape', 'South Africa',
   'REF002', 'Design', 'jane.smith@example.com', 'BA Graphic Design',
   '3 years UI/UX design', 'Figma, Adobe Suite',
   'Creative designer', 1, 'Potential hire'),
   
  (NOW(), 'Mike', 'Johnson', 'Mike Johnson', '5551234567', 'Durban', 'KwaZulu-Natal', 'South Africa',
   'REF003', 'Management', 'mike.johnson@example.com', 'MBA',
   '10 years project management', 'Leadership, Agile',
   'Seasoned manager', 0, 'Needs further review');
