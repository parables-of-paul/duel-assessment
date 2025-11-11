import React, { useEffect, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS } from 'chart.js/auto';
import { Card, Select, MenuItem, TextField, Button, Container } from '@mui/material';
import './App.css';
import UserTable from './UserTable.jsx';

function App() {
  const [chartData, setChartData] = useState({
    labels: ['Clean', 'Dirty'],
    datasets: [{
      data: [0, 0],
      backgroundColor: ['#00ff00', '#ff0000']
    }]
  });
  
  const [searchField, setSearchField] = useState('user_id');
  const [searchValue, setSearchValue] = useState('');
  const [queryData, setQueryData] = useState(null);

  useEffect(() => {
    async function fetchCountData(){
      await fetch(`https://xexza4hl5d.execute-api.us-east-1.amazonaws.com/dev/data-health`, {
        method: "GET",
        headers: {
          "Content-Type": "Application/json"
        }
      })
      .then(async (response) => {
        const data = await response.json();
        setChartData({
          labels: ['Clean', 'Dirty'],
          datasets: [{
            data: [data?.cleanPercent, data?.dumpPercent],
            backgroundColor: ['#00ff00', '#ff0000']
          }]
        });
      })
    }
    fetchCountData();
  }, []);

  const handleSearch = async () => {
    console.log(`about to hit: https://xexza4hl5d.execute-api.us-east-1.amazonaws.com/dev/query?property=${searchField}&value=${searchValue}`);
    await fetch(`https://xexza4hl5d.execute-api.us-east-1.amazonaws.com/dev/query?property=${searchField}&value=${searchValue}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json"
      }
    })
    .then(async (response) => {
      if(response.status === 200){
        const data = await response.json();
        setQueryData(data?.data)
      } else {
        setQueryData(null);
      }
    })
    console.log(`Searching ${searchField}: ${searchValue}`);
  };

  return (
    <Container style={{ backgroundColor: '#e5e5e5', minHeight: '100vh', padding: '20px' }}>
      <Card style={{ backgroundColor: '#ffffff', padding: '20px', marginBottom: '20px' }}>
        <h2>Data Health</h2>
        <Bar 
          data={chartData}
          options={{
            responsive: true,
            plugins: {
              legend: {
                display: false
              }
            },
            scales: {
              y: {
                beginAtZero: true
              }
            }
          }}
        />
      </Card>

      <Card style={{ backgroundColor: '#ffffff', padding: '20px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <Select
            value={searchField}
            onChange={(e) => setSearchField(e.target.value)}
            style={{ minWidth: '150px' }}
          >
            <MenuItem value="user_id">User ID</MenuItem>
            <MenuItem value="email">Email</MenuItem>
            <MenuItem value="tiktok_handle">TikTok Handle</MenuItem>
            <MenuItem value="instagram_handle">Instagram Handle</MenuItem>
          </Select>
          <TextField 
            value={searchValue}
            onChange={(e) => setSearchValue(e.target.value)}
            placeholder="Enter search value..."
          />
          <Button 
            variant="contained" 
            onClick={handleSearch}
            style={{ backgroundColor: '#000000', color: '#ffffff' }}
          >
            Fetch
          </Button>
        </div>
        <div style={{display: 'flex', gap: '10px'}}>
          {queryData !== null && (
            <UserTable user={queryData} querySetter={setQueryData}/>
          )}
        </div>
      </Card>
    </Container>
  );
}

export default App;