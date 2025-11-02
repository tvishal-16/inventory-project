import React from 'react';

export default function EmployeeTable({ employees }) {
  return (
    <section className="employees-table">
      <div className="table-head">
        <h4>Employees</h4>
        <button className="btn">Add New Employee</button>
      </div>

      <table>
        <thead>
          <tr>
            <th>Employee Name</th>
            <th>Emp ID</th>
            <th>Department</th>
            <th>Email</th>
            <th>Joining Date</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((e, i) => (
            <tr key={e.id}>
              <td>{e.name}</td>
              <td>{String(6 + i).padStart(6, '0')}</td>
              <td>{e.department}</td>
              <td>{e.email}</td>
              <td>{e.joining_date?.slice(0, 10)}</td>
              <td>{e.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
